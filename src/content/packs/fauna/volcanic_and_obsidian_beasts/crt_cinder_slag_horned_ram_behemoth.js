/**
 * @file src/content/packs/fauna/volcanic_and_obsidian_beasts/crt_cinder_slag_horned_ram_behemoth.js
 * Cinder Slag-Horned Ram Behemoth (`crt_cinder_slag_horned_ram_behemoth`).
 * Biome: `cinder_charred_thicket` | Polity: `cinder_abyss_cult` (`vs = 0.03m`).
 *
 * Massive volcanic highland armored ram-behemoth (`quadruped`, 7 mesh bones, 11 drawCalls):
 * - Huge hunched barrel body wrapped in shaggy soot-grey wool ruff (`fur`), topped by
 *   jagged basalt-slag dorsal armor plates (`stone`) with recessed ember-orange ridge
 *   fissure vents (`emissive_rune`).
 * - Broad charging ram skull with thick woolen beard/cheeks (`fur`), sweeping curling
 *   spiral obsidian horns (`glaze`) inlaid along the outer ridge with glowing ember-orange
 *   veins (`emissive_rune`), and symmetric even-aligned blazing amber eyes.
 * - Heavy forged-slag armored legs ending in massive flared cloven hooves grounded at
 *   y = 0..2 (`forged_metal`).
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

export const ASSET_ID = 'crt_cinder_slag_horned_ram_behemoth';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'cinder_abyss_cult';
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'stone', 'glaze', 'forged_metal', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'caprid_volcanic_behemoth',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'VolcanicHighlandBehemoth',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Horizontal',
  nocturnalDilate: true,
  nightGlow: 0.78,
  moodTint: Object.freeze([1.0, 0.56, 0.12]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.06, 0.24]),
      max: Object.freeze([-0.12, 0.12, 0.30]),
    }),
    center: Object.freeze([-0.15, 0.09, 0.27]),
    facing: Object.freeze([-0.55, 0, 0.84]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff8a18',
    eyelidHex: '#2e2b33',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.06, 0.24]),
      max: Object.freeze([0.18, 0.12, 0.30]),
    }),
    center: Object.freeze([0.15, 0.09, 0.27]),
    facing: Object.freeze([0.55, 0, 0.84]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff8a18',
    eyelidHex: '#2e2b33',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.15,
  sway: 0.03,
  lateral: 0.014,
  counter: 0.032,
  tailLag: 0.5,
  crestLag: 0.12,
  breathHz: 0.34,
  breath: 0.011,
  curiosity: 0.18,
  windup: 0.45,
  strike: 0.18,
  recovery: 0.48,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'slag_horned_ash_ram',
    look: Object.freeze({ form: 'ash_soot', biome: BIOME_ID }),
    summaryZh: '熔角灰毛巨羚：蓬松煤灰绒颈鬣、玄岩背甲、炽橙脉纹黑曜盘角与锻渣分蹄',
  }),
  Object.freeze({
    id: 'slag_horned_basalt_ram',
    look: Object.freeze({ form: 'basalt_gold', biome: 'caldera_rim' }),
    summaryZh: '玄岩金脉巨羚：深青岩灰厚毛、赤曜磐甲、金琥珀火脉巨角与乌钢重蹄',
  }),
]);

const P_ASH = Object.freeze({
  woolDeep: paint('fur', 0x26262b, { variance: 0.05 }),
  woolMid: paint('fur', 0x43424a, { variance: 0.06 }),
  woolLit: paint('fur', 0x69666e, { variance: 0.06 }),
  woolFrost: paint('fur', 0x857f82, { variance: 0.05 }),
  basaltDark: paint('ashlar', 0x1e1b21, { variance: 0.05 }),
  basaltMid: paint('ashlar', 0x38323b, { variance: 0.05 }),
  basaltEdge: paint('ashlar', 0x594e59, { variance: 0.04 }),
  obsCore: paint('glaze', 0x15131f, { variance: 0.04 }),
  obsPlate: paint('glaze', 0x282238, { variance: 0.05 }),
  obsEdge: paint('glaze', 0x4c4266, { variance: 0.04 }),
  slagShaft: paint('metal', 0x2a282e, { variance: 0.05 }),
  slagMid: paint('metal', 0x45414a, { variance: 0.05 }),
  slagHoof: paint('metal', 0x6e6569, { variance: 0.04 }),
  slagSole: 0x18161a,
  emberDeep: 0xcc3a0e,
  emberMid: 0xff7b14,
  emberBright: 0xffc038,
  emberCore: 0xfff3a8,
  eyeIris: 0xff9219,
  eyeGlint: 0xfff7ba,
});

const P_BASALT = Object.freeze({
  ...P_ASH,
  woolDeep: paint('fur', 0x1d2026, { variance: 0.05 }),
  woolMid: paint('fur', 0x333942, { variance: 0.06 }),
  woolLit: paint('fur', 0x545d66, { variance: 0.06 }),
  woolFrost: paint('fur', 0x727a82, { variance: 0.05 }),
  emberDeep: 0xb8680b,
  emberMid: 0xeba11c,
  emberBright: 0xffdf57,
  eyeIris: 0xffc82b,
});

const RAM_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.2, 0.2], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.56], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.78 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.58 }),
});

function buildRamProfile() {
  return anatomicalProfile([
    { z: -21, cy: 29.0, rx: 5.5, ryTop: 6.2, ryBot: 5.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -12, cy: 30.0, rx: 9.8, ryTop: 9.2, ryBot: 8.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 29.8, rx: 9.5, ryTop: 9.6, ryBot: 8.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 8, cy: 32.0, rx: 11.4, ryTop: 11.8, ryBot: 9.8, station: ANATOMY_STATIONS.withers_crest },
    { z: 16, cy: 33.2, rx: 11.2, ryTop: 11.6, ryBot: 9.6, station: ANATOMY_STATIONS.chest_keel },
    { z: 22, cy: 32.5, rx: 7.4, ryTop: 8.0, ryBot: 7.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawCurledGlowingHorn(rod, s, pal) {
  // Massive sweeping spiral curling obsidian ram horn (`glaze`, 3-4 vox thick -> survives LOD1 cleanly!)
  const mainNodes = [
    [SYM_CX + s * 4.2, 43.0, 20.5, 3.3],
    [SYM_CX + s * 9.5, 49.0, 17.5, 3.1],
    [SYM_CX + s * 15.8, 50.0, 12.5, 2.9],
    [SYM_CX + s * 20.2, 44.5, 11.0, 2.7],
    [SYM_CX + s * 21.0, 36.5, 14.5, 2.5],
    [SYM_CX + s * 18.2, 31.0, 20.5, 2.2],
    [SYM_CX + s * 14.5, 32.0, 25.5, 1.9],
  ];
  rod(
    mainNodes,
    (_x, y, z, t) => {
      const rib = (Math.floor(t * 24) & 1) === 0;
      return rib ? pal.obsEdge(0, y, z) : t > 0.72 ? pal.obsPlate(0, y, z) : pal.obsCore(0, y, z);
    },
    'glaze',
  );

  // Recessed glowing molten-orange magma vein tracing cleanly along front-outer spiral ridge (`emissive_rune`)
  // Framed above and below by dark glossy ribbed obsidian so horns stay unmistakably obsidian!
  const veinNodes = [
    [SYM_CX + s * 5.2, 44.0, 22.8, 1.15],
    [SYM_CX + s * 10.6, 49.6, 19.8, 1.1],
    [SYM_CX + s * 16.8, 50.2, 14.8, 1.1],
    [SYM_CX + s * 21.6, 44.6, 13.0, 1.05],
    [SYM_CX + s * 22.2, 36.5, 16.6, 1.0],
    [SYM_CX + s * 19.4, 31.2, 22.0, 0.95],
  ];
  rod(
    veinNodes,
    (_x, _y, _z, t) => (t > 0.42 && t < 0.62 ? pal.emberBright : t < 0.2 || t > 0.8 ? pal.emberDeep : pal.emberMid),
    'emissive_rune',
  );
}

function drawClovenSlagHoof(point, cx, cz, pal) {
  // Heavy flared forged-metal cloven slag hoof grounded 3 vox thick (y = 0..2)
  for (let y = 0; y <= 5; y += 1) {
    const rX = y <= 2 ? 3.8 : y <= 4 ? 3.0 : 2.6;
    const rF = y <= 2 ? 4.4 : 3.0;
    const rB = y <= 2 ? 3.2 : 2.6;
    for (let z = Math.floor(cz - rB - 1); z <= Math.ceil(cz + rF + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rX - 1); x <= Math.ceil(cx + rX + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rX, dz / rz) > 1.02) continue;
        // Bold cloven split notch on front while keeping both claw lobes >= 2 vox wide!
        if (y <= 2 && Math.abs(dx) < 0.55 && dz >= 2.6) continue;
        const col = y === 0 ? pal.slagSole : y <= 3 ? pal.slagHoof(x, y, z) : pal.slagMid(x, y, z);
        point(x, y, z, col, 'forged_metal');
      }
    }
  }
}

function attachRamMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const head = handle.joints.head;
    const torso = handle.joints.torso;
    if (key === 'graze' && head && torso) {
      torso.rotation.x = 0;
      head.rotation.x = 0.52 + Math.sin(t * 2.0) * 0.05;
      if (torso.object3D) torso.object3D.rotation.set(torso.rotation.x, torso.rotation.y, torso.rotation.z);
      if (head.object3D) head.object3D.rotation.set(head.rotation.x, head.rotation.y, head.rotation.z);
    } else if ((key === 'attack_charge' || key === 'attack') && head) {
      head.rotation.x = 0.34 + Math.sin(t * 6.0) * 0.08;
      if (head.object3D) head.object3D.rotation.set(head.rotation.x, head.rotation.y, head.rotation.z);
    }
    return res;
  };
}

export function buildCinderSlagHornedRamBehemothVisual(ctx = {}) {
  const form = ctx.look?.form || 'ash_soot';
  const pal = form === 'basalt_gold' ? P_BASALT : P_ASH;
  const profile = buildRamProfile();

  return buildVolcanicBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: RAM_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachRamMotion,
    sculpt(part) {
      // 1. Torso: shaggy soot-grey wool ruff + basalt-slag dorsal armor + glowing fissure vents
      part('torso', 'root', [0, 31, 0], [-18, 16, -24], [17, 50, 24], 'fur', ({ loft, symEllipsoid, box, spike }) => {
        loft(
          profile,
          -20,
          20,
          (x, y, z, v) => {
            const clump = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 41);
            if (z >= 4 || v > 0.2) {
              return { color: clump > 0.72 ? pal.woolFrost(x, y, z) : clump > 0.35 ? pal.woolLit(x, y, z) : pal.woolMid(x, y, z), mat: 'fur' };
            }
            return { color: v < -0.35 ? pal.woolDeep(x, y, z) : pal.woolMid(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Huge shaggy soot-grey wool shoulder ruff mantle & chest beard (`fur`)
        symEllipsoid(0, 33.0, 14.5, 13.0, 12.2, 8.6, (x, y, z) => {
          const clump = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 67);
          return y >= 39 || clump > 0.72 ? pal.woolFrost(x, y, z) : clump > 0.38 ? pal.woolLit(x, y, z) : pal.woolMid(x, y, z);
        }, 'fur');
        // Shaggy hanging upper shoulder & hip wool skirts seamlessly covering leg tops
        for (const s of [-1, 1]) {
          symEllipsoid(s * 9.0, 24.5, 11.5, 4.4, 5.2, 5.2, pal.woolMid, 'fur');
          symEllipsoid(s * 8.5, 24.0, -12.0, 4.0, 4.8, 5.0, pal.woolDeep, 'fur');
        }
        // Thick shaggy ram brisket ruff cascading under chest
        symEllipsoid(0, 24.0, 18.0, 6.2, 4.6, 5.4, pal.woolLit, 'fur');

        // Jagged basalt-slag dorsal armor saddle plates (`stone`) straddling the high ridge
        const armorBands = [
          [9.5, 42.5, 10.5, 4.8, 4.4],
          [1.5, 40.5, 9.6, 4.6, 4.2],
          [-6.5, 38.8, 8.8, 4.4, 4.0],
          [-14.0, 37.2, 7.6, 4.0, 3.6],
        ];
        for (const [az, ay, aw, ah, ad] of armorBands) {
          symEllipsoid(0, ay, az, aw, ah, ad, (x, y, z) => (
            y >= ay + ah - 1.5 || Math.abs(x - SYM_CX) >= aw - 2.0 ? pal.basaltEdge(x, y, z) : pal.basaltDark(x, y, z)
          ), 'stone');
          spike([SYM_CX, ay + ah - 1.0, az], [SYM_CX, ay + ah + 3.2, az - 2.5], 2.0, 1.3, pal.basaltEdge, 'stone');
        }
        // Glowing ember-orange ridge fissure vents recessed between basalt armor plates
        for (const [vz, vy] of [[5.5, 42.5], [-2.5, 40.8], [-10.5, 39.2]]) {
          box(-4, vy - 1, vz - 1, 3, vy + 2, vz + 1, (_x, y) => (y >= vy + 1 ? pal.emberCore : pal.emberMid), 'emissive_rune');
        }
      });

      // 2. Charging ram skull + massive curling glowing-veined obsidian horns + woolen beard + symmetric eyes
      part('head', 'torso', [0, 35, 16], [-26, 26, 6], [25, 58, 34], 'fur', ({ sweep, symEllipsoid, rod, symEyes }) => {
        // Thick muscular ram neck
        sweep(
          [
            { x: SYM_CX, y: 34.0, z: 14.5, rx: 6.8, ry: 7.0 },
            { x: SYM_CX, y: 37.0, z: 19.5, rx: 6.0, ry: 6.2 },
            { x: SYM_CX, y: 38.5, z: 23.0, rx: 5.8, ry: 5.8 },
          ],
          (x, y, z) => ({ color: y >= 40 ? pal.woolFrost(x, y, z) : pal.woolMid(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );

        // Broad woolen ram cranium + rugged heavy snout
        symEllipsoid(0, 38.5, 24.0, 6.2, 5.6, 5.8, pal.woolMid, 'fur');
        sweep(
          [
            { x: SYM_CX, y: 37.8, z: 25.5, rx: 4.8, ry: 4.2 },
            { x: SYM_CX, y: 35.8, z: 29.8, rx: 3.6, ry: 3.2 },
            { x: SYM_CX, y: 34.5, z: 32.5, rx: 2.8, ry: 2.5 },
          ],
          (x, y, z) => ({ color: z >= 31 ? pal.woolDeep(x, y, z) : pal.woolMid(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
        // Shaggy soot-grey throat beard under ram chin
        symEllipsoid(0, 31.8, 25.0, 3.8, 3.5, 3.8, pal.woolLit, 'fur');

        // Heavy obsidian battering-ram brow shield (`glaze`)
        symEllipsoid(0, 42.2, 24.5, 6.0, 2.6, 5.2, (x, y, z) => (
          y >= 43 ? pal.obsEdge(x, y, z) : pal.obsPlate(x, y, z)
        ), 'glaze');
        symEllipsoid(0, 39.2, 28.5, 3.4, 2.0, 3.2, pal.obsPlate, 'glaze');

        // Massive sweeping curling spiral obsidian ram horns inlaid with glowing ember-orange veins!
        for (const s of [-1, 1]) {
          drawCurledGlowingHorn(rod, s, pal);
          // Thick alert ram ears angled sideways beneath horn coils
          rod(
            [[SYM_CX + s * 5.2, 39.5, 21.0, 1.8], [SYM_CX + s * 9.5, 39.0, 18.5, 1.45]],
            pal.woolDeep,
            'fur',
          );
        }

        // Symmetric even-aligned blazing amber eyes (x in {-6,-5} and {4,5}, y in {38,39}, z in {24,25})
        // Clear of brow shield (y >= 41) & horn coils for crisp LOD0 & LOD1 survival
        symEyes(4, 38, 24, pal.eyeIris, pal.eyeGlint, 'eye_luminous', 1);
      });

      // 3. Thick stubby soot-grey wool tail (`fur`, 1 draw)
      part('tail', 'torso', [0, 30, -20], [-6, 20, -32], [5, 35, -17], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: SYM_CX, y: 29.8, z: -19.5, rx: 3.0, ry: 3.0 },
            { x: SYM_CX, y: 26.5, z: -25.5, rx: 2.8, ry: 2.8 },
            { x: SYM_CX, y: 23.0, z: -29.0, rx: 2.2, ry: 2.2 },
          ],
          (x, y, z) => ({ color: y >= 27 ? pal.woolLit(x, y, z) : pal.woolDeep(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-7. Powerful forged-slag armored ram legs & heavy flared cloven slag hooves (`forged_metal`, 4 draws)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const cx = SYM_CX + s * 8.5;
        const xPivot = s < 0 ? -9 : 8;
        const xLo = s < 0 ? -15 : 2;
        const xHi = s < 0 ? -3 : 14;
        for (const [front, zBase] of [[true, 11], [false, -12]]) {
          const tag = (front ? 'F' : 'B') + side;
          part(`leg_${tag}`, 'torso', [xPivot, 24, zBase], [xLo, 0, zBase - 8], [xHi, 30, zBase + 8], 'forged_metal', ({ limb, point }) => {
            limb(
              [
                { x: cx, y: 26, z: zBase, rxLat: 4.2, rxMed: 3.6, rFront: 4.4, rBack: 4.4 },
                { x: cx, y: 17, z: zBase + (front ? 0.8 : -2.4), rxLat: 3.4, rxMed: 3.0, rFront: 3.4, rBack: 3.6 },
                { x: cx, y: 9.5, z: zBase + (front ? 0.0 : -1.4), rxLat: 2.9, rxMed: 2.6, rFront: 3.0, rBack: 3.0 },
                { x: cx, y: 4.5, z: zBase + 0.5, rxLat: 2.9, rxMed: 2.6, rFront: 3.0, rBack: 2.8 },
              ],
              (x, y, z) => ({
                color: y >= 15 ? pal.slagShaft(x, y, z) : pal.slagMid(x, y, z),
                mat: 'forged_metal',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawClovenSlagHoof(point, Math.round(cx), zBase + 1, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildVolcanicBeastEntry({
  id: ASSET_ID,
  name: '熔角煤羊巨兽',
  nameEn: 'Cinder Slag-Horned Ram Behemoth',
  lore: '盘踞于焦烬枯林高崖的火山巨羚，蓬松煤灰厚绒颈鬣下覆盖着玄武岩甲，双侧盘旋的黑曜巨角嵌满炽橙火脉，锻造熔渣分蹄重踏震裂焦岩。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'caldera_rim', 'highland_ridge'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'large_volcanic_ram_behemoth',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.69, y: 0, z: -0.975 }),
    max: Object.freeze({ x: 0.69, y: 1.59, z: 0.975 }),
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
      tag: 'slag_ram_behemoth_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.63, y: 0, z: -0.93 }),
        max: Object.freeze({ x: 0.63, y: 1.53, z: 0.93 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['fauna', 'creature', 'monster', 'volcanic', 'obsidian', 'ram', 'behemoth', 'quadruped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 11,
    maxHp: 265,
    ac: 18,
    speed: 14.0,
    abilities: { STR: 23, DEX: 12, CON: 22, INT: 6, WIS: 14, CHA: 12 },
    actions: ['obsidian_horn_ram', 'slag_hoof_stomp', 'cinder_ridge_quake'],
    xpReward: 2600,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.48 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'horn_crown', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.46, z: 0.12 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#15131f', eyelidHex: '#282238' },
    mouth: { bone: 'head', lipHex: '#43424a', backingHex: '#1e1b21' },
    overlays: { eyeGlow01: 0.78, eyeGlowHex: '#ff9219' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'glaze', fixed: 'emissive_rune' },
  buildVisual: buildCinderSlagHornedRamBehemothVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
