/**
 * @file src/content/packs/fauna/volcanic_and_obsidian_beasts/crt_cinder_magma_shell_armadillo_drake.js
 * Cinder Magma-Shell Armadillo Drake (`crt_cinder_magma_shell_armadillo_drake`).
 * Biome: `cinder_charred_thicket` | Polity: `cinder_abyss_cult` (`vs = 0.03m`).
 *
 * Low-slung heavily armored volcanic drake-ankylosaur (`quadruped`, 7 mesh bones, 12 drawCalls):
 * - Broad domed carapace of 5 overlapping curved obsidian shell bands (`glaze`) laced
 *   with blazing molten-amber fissure seam grooves (`emissive_rune`, zero static fluids!)
 *   and spiked basalt-iron skirt osteoderms.
 * - Low wedge-shaped armored drake skull (`glaze` + `scale`) with swept brow horns,
 *   glowing amber slit eyes, and fiery jaw vents (`emissive_rune`).
 * - Thick ringed armored tail ending in a massive spiked iron-slag mace club (`iron`).
 * - Four wide-stance heavy armored drake pillar legs grounded at y = 0..2 (`scale`).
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
} from './volcanicBeastsRigKit.js';

export const ASSET_ID = 'crt_cinder_magma_shell_armadillo_drake';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'cinder_abyss_cult';
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['glaze', 'scale', 'iron', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ankylosaur_drake',
  archetype: 'armored_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'VolcanicSiegeDrake',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'SlitVertical',
  nocturnalDilate: true,
  nightGlow: 0.85,
  moodTint: Object.freeze([1.0, 0.64, 0.14]),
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
    facing: Object.freeze([-0.42, 0, 0.91]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff9d1a',
    eyelidHex: '#201a28',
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
    facing: Object.freeze([0.42, 0, 0.91]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff9d1a',
    eyelidHex: '#201a28',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_tail_sweep',
  'attack_charge',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'reptilian',
  bendSign: -1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.95,
  sway: 0.025,
  lateral: 0.012,
  counter: 0.02,
  tailLag: 0.6,
  crestLag: 0.1,
  breathHz: 0.32,
  breath: 0.008,
  curiosity: 0.16,
  windup: 0.48,
  strike: 0.2,
  recovery: 0.52,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'molten_amber_drake',
    look: Object.freeze({ form: 'molten_amber', biome: BIOME_ID }),
    summaryZh: '熔珀重甲犰龙：层叠曜石穹甲、炽亮熔珀甲缝与黑铁矿渣流星锤尾',
  }),
  Object.freeze({
    id: 'sulfur_scoria_drake',
    look: Object.freeze({ form: 'sulfur_scoria', biome: 'caldera_rim' }),
    summaryZh: '硫烬浮岩犰龙：焦青火山岩甲、硫金炽光裂隙与青铜熔渣刺锤尾',
  }),
]);

const P_AMBER = Object.freeze({
  obsCore: paint('glaze', 0x161420, { variance: 0.04 }),
  obsBand: paint('glaze', 0x292438, { variance: 0.05 }),
  obsRim: paint('glaze', 0x4b4363, { variance: 0.04 }),
  hideDark: paint('scale', 0x231d1f, { variance: 0.05 }),
  hideMid: paint('scale', 0x382d2d, { variance: 0.05 }),
  hideBelly: paint('scale', 0x4f3e38, { variance: 0.04 }),
  slagIron: paint('metal', 0x2e2e36, { variance: 0.05 }),
  slagEdge: paint('metal', 0x5c5c69, { variance: 0.05 }),
  slagTip: 0x85838f,
  seamDeep: 0xd94b0f,
  seamMid: 0xff8c1a,
  seamBright: 0xffd147,
  seamCore: 0xfff3a8,
  eyeIris: 0xffa61f,
  eyeGlint: 0xfff6b8,
});

const P_SULFUR = Object.freeze({
  ...P_AMBER,
  obsCore: paint('glaze', 0x1d2124, { variance: 0.04 }),
  obsBand: paint('glaze', 0x30373c, { variance: 0.05 }),
  obsRim: paint('glaze', 0x556066, { variance: 0.04 }),
  slagIron: paint('metal', 0x3d362c, { variance: 0.05 }),
  slagEdge: paint('metal', 0x73644d, { variance: 0.05 }),
  seamDeep: 0xb8860b,
  seamMid: 0xeba923,
  seamBright: 0xf7db57,
  seamCore: 0xfffad0,
  eyeIris: 0xf7d036,
});

const DRAKE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.34], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.62 }),
  tail: jointLimits('tail', false, { rx: [-0.26, 0.28], ry: [-0.62, 0.62], rz: [-0.18, 0.18], bend: 0.72 }),
});

function buildArmadilloProfile() {
  return anatomicalProfile([
    { z: -20, cy: 14.5, rx: 6.5, ryTop: 5.5, ryBot: 4.5, station: ANATOMY_STATIONS.muscular_croup },
    { z: -11, cy: 15.8, rx: 12.6, ryTop: 8.8, ryBot: 6.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: 0, cy: 16.5, rx: 14.2, ryTop: 10.0, ryBot: 6.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 10, cy: 16.0, rx: 12.8, ryTop: 9.0, ryBot: 6.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 18, cy: 15.0, rx: 7.4, ryTop: 5.8, ryBot: 4.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawShellBand(point, zCenter, halfZ, halfX, yBase, archH, pal, thickY = 3.2) {
  for (let dz = -halfZ; dz <= halfZ; dz += 1) {
    const z = Math.round(zCenter + dz);
    for (let u = -halfX; u <= halfX; u += 1) {
      const t = u / Math.max(1, halfX);
      const x = Math.round(SYM_CX + u);
      const yTop = yBase + Math.sqrt(Math.max(0, 1 - t * t)) * archH;
      const isEdge = Math.abs(u) >= halfX - 1.5 || dz === -halfZ || dz === halfZ;
      for (let dy = 0; dy <= Math.ceil(thickY); dy += 1) {
        const y = Math.round(yTop - dy);
        if (y < yBase - 2) continue;
        const col = isEdge ? pal.obsRim(x, y, z) : dy === 0 ? pal.obsBand(x, y, z) : pal.obsCore(x, y, z);
        point(x, y, z, col, 'glaze');
      }
    }
  }
}

function drawMoltenSeamArch(point, zCenter, halfX, yBase, archH, pal) {
  // Continuous 2-vox wide phase-aligned molten-amber seam arch slightly proud for crisp LOD1 survival
  const z0 = Math.floor(zCenter / 2) * 2;
  for (let dz = 0; dz <= 1; dz += 1) {
    const z = z0 + dz;
    for (let u = -halfX; u <= halfX; u += 1) {
      const t = u / Math.max(1, halfX);
      const x = Math.round(SYM_CX + u);
      const yTop = yBase + Math.sqrt(Math.max(0, 1 - t * t)) * archH;
      const glow = Math.abs(t) < 0.25 ? pal.seamBright : Math.abs(t) < 0.65 ? pal.seamMid : pal.seamDeep;
      for (let dy = 0; dy <= 2; dy += 1) {
        point(x, Math.round(yTop - dy), z, dy === 2 ? pal.seamDeep : glow, 'emissive_rune');
      }
    }
  }
}

function drawStoutDrakeFoot(point, cx, cz, pal) {
  for (let y = 0; y <= 3; y += 1) {
    const rX = y <= 2 ? 4.2 : 3.2;
    const rF = y <= 2 ? 4.8 : 3.4;
    const rB = y <= 2 ? 3.5 : 3.0;
    for (let z = Math.floor(cz - rB - 1); z <= Math.ceil(cz + rF + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rX - 1); x <= Math.ceil(cx + rX + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rX, dz / rz) > 1.02) continue;
        if (y <= 1 && dz >= 3.2 && Math.abs(Math.abs(dx) - 1.5) < 0.45) continue;
        const col = y <= 1 && dz >= 3.2 ? pal.obsRim(x, y, z) : y === 0 ? pal.hideDark(x, y, z) : pal.hideMid(x, y, z);
        point(x, y, z, col, 'scale');
      }
    }
  }
}

function attachDrakeMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const tail = handle.joints.tail;
    const head = handle.joints.head;
    if (key === 'attack_tail_sweep' && tail) {
      tail.rotation.y = Math.sin(t * 7.2) * 0.56;
      if (tail.object3D) tail.object3D.rotation.set(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    } else if (tail && key !== 'death') {
      tail.rotation.y += Math.sin(t * 2.2) * 0.14;
      if (tail.object3D) tail.object3D.rotation.set(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    }
    if (key === 'attack_charge' && head) {
      head.rotation.x = 0.22;
      if (head.object3D) head.object3D.rotation.set(head.rotation.x, head.rotation.y, head.rotation.z);
    }
    return res;
  };
}

export function buildCinderMagmaShellArmadilloDrakeVisual(ctx = {}) {
  const form = ctx.look?.form || 'molten_amber';
  const pal = form === 'sulfur_scoria' ? P_SULFUR : P_AMBER;
  const profile = buildArmadilloProfile();

  return buildVolcanicBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: DRAKE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachDrakeMotion,
    sculpt(part) {
      // 1. Torso: broad low armored drake body + 5 overlapping obsidian shell bands + molten-amber seam grooves
      part('torso', 'root', [0, 16, 0], [-22, 6, -24], [21, 34, 22], 'scale', ({ loft, point, spike, symEllipsoid }) => {
        loft(
          profile,
          -19,
          17,
          (x, y, z, v) => {
            if (v < -0.3) return { color: pal.hideBelly(x, y, z), mat: 'scale' };
            return { color: v > 0.2 ? pal.hideDark(x, y, z) : pal.hideMid(x, y, z), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );

        // 5 overlapping stepped curved obsidian armadillo-drake carapace shell bands (`glaze`)
        // Kept cleanly spaced around even-aligned z seams so molten-amber arches stay continuous at LOD1!
        const shellBands = [
          { z: 13.0, hz: 2.2, hx: 14.5, yBase: 14.5, arch: 13.0 },
          { z: 6.0, hz: 2.2, hx: 16.5, yBase: 14.0, arch: 15.2 },
          { z: -0.5, hz: 2.3, hx: 17.5, yBase: 13.8, arch: 16.4 },
          { z: -7.5, hz: 2.2, hx: 16.2, yBase: 14.0, arch: 15.0 },
          { z: -14.0, hz: 2.2, hx: 14.0, yBase: 14.5, arch: 12.6 },
        ];
        for (const b of shellBands) {
          drawShellBand(point, b.z, b.hz, b.hx, b.yBase, b.arch, pal, 3.4);
          // Stubby bold dorsal keel boss crowning each armor band
          symEllipsoid(0, b.yBase + b.arch + 0.8, b.z, 2.5, 2.2, 2.2, pal.obsRim, 'glaze');
        }

        // 4 blazing phase-aligned molten-amber seam arches nestled clearly between obsidian bands (`emissive_rune`)
        const seams = [
          { z: 9, hx: 15.8, yBase: 14.5, arch: 14.2 },
          { z: 2, hx: 17.2, yBase: 14.2, arch: 15.8 },
          { z: -4, hx: 16.8, yBase: 14.2, arch: 15.6 },
          { z: -11, hx: 15.2, yBase: 14.5, arch: 13.6 },
        ];
        for (const s of seams) {
          drawMoltenSeamArch(point, s.z, s.hx, s.yBase, s.arch, pal);
        }

        // Lateral armored skirt osteoderm spikes projecting cleanly from both carapace rims
        for (const s of [-1, 1]) {
          for (const [sz, ox, oy, len] of [
            [11, 13.5, 15.0, 5.5],
            [5, 15.5, 14.5, 6.2],
            [-1, 16.2, 14.5, 6.2],
            [-7, 15.2, 14.5, 5.8],
            [-13, 13.0, 15.0, 5.0],
          ]) {
            spike(
              [SYM_CX + s * ox, oy, sz],
              [SYM_CX + s * (ox + len), oy + 1.5, sz - 2.0],
              2.2,
              1.3,
              (_x, _y, _z, t) => (t > 0.55 ? pal.obsRim : pal.obsBand),
              'glaze',
            );
          }
        }
      });

      // 2. Low wedge-shaped armored drake skull + swept brow horns + glowing amber eyes & jaw seam
      part('head', 'torso', [0, 16, 17], [-12, 9, 14], [11, 28, 36], 'scale', ({ sweep, symEllipsoid, spike, box, symEyes }) => {
        sweep(
          [
            { x: SYM_CX, y: 15.5, z: 16.5, rx: 6.2, ry: 5.0 },
            { x: SYM_CX, y: 16.0, z: 22.0, rx: 5.6, ry: 4.5 },
            { x: SYM_CX, y: 15.8, z: 27.5, rx: 4.4, ry: 3.4 },
            { x: SYM_CX, y: 15.2, z: 32.5, rx: 3.0, ry: 2.5 },
          ],
          (x, y, z) => ({ color: y >= 17 ? pal.hideDark(x, y, z) : pal.hideMid(x, y, z), mat: 'scale' }),
          { capStart: true, capEnd: true },
        );

        // Armored obsidian ankylosaur dome plate + snout beak guard (`glaze`)
        symEllipsoid(0, 19.6, 23.5, 6.4, 3.0, 5.6, (x, y, z) => (
          y >= 21 ? pal.obsRim(x, y, z) : pal.obsBand(x, y, z)
        ), 'glaze');
        symEllipsoid(0, 17.6, 30.8, 3.4, 2.2, 3.8, pal.obsBand, 'glaze');

        // Bold swept obsidian brow horns + cheek armor spikes flaring fiercely outward
        for (const s of [-1, 1]) {
          spike([SYM_CX + s * 4.8, 19.5, 22.0], [SYM_CX + s * 12.0, 25.0, 15.5], 2.2, 1.35, (_x, _y, _z, t) => (
            t > 0.6 ? pal.obsRim : pal.obsBand
          ), 'glaze');
          spike([SYM_CX + s * 5.0, 15.5, 23.0], [SYM_CX + s * 10.2, 15.5, 19.0], 1.8, 1.25, pal.obsCore, 'glaze');
        }

        // Sleek armored obsidian snout tip with recessed lower molten-amber jaw-seam vent (no duck-bill square!)
        symEllipsoid(0, 17.0, 33.8, 2.3, 1.9, 1.8, pal.obsCore, 'glaze');
        box(-3, 13, 29, 2, 14, 32, pal.seamDeep, 'emissive_rune');
        box(-2, 14, 31, 1, 14, 33, pal.seamMid, 'emissive_rune');

        // Symmetric even-aligned glowing amber eyes (x in {-6,-5} and {4,5}, y in {18,19}, z in {24,25})
        // Positioned clearly below armored brow dome edge (y >= 20)
        symEyes(4, 18, 24, pal.eyeIris, pal.eyeGlint, 'eye_luminous', 1);
      });

      // 3. Thick armored ringed tail ending in MASSIVE SPIKED IRON-SLAG MACE CLUB (`glaze` + `iron`)
      part('tail', 'torso', [0, 15, -20], [-14, 8, -50], [13, 28, -16], 'glaze', ({ sweep, symEllipsoid, spike }) => {
        sweep(
          [
            { x: SYM_CX, y: 15.0, z: -18.5, rx: 5.4, ry: 4.4 },
            { x: SYM_CX, y: 14.5, z: -26.0, rx: 4.2, ry: 3.6 },
            { x: SYM_CX, y: 14.2, z: -33.0, rx: 3.3, ry: 3.0 },
            { x: SYM_CX, y: 14.8, z: -39.5, rx: 3.0, ry: 2.8 },
          ],
          (x, y, z) => ({
            color: (Math.floor(z / 3) & 1) === 0 ? pal.obsRim(x, y, z) : pal.obsCore(x, y, z),
            mat: 'glaze',
          }),
          { capStart: true, capEnd: true },
        );

        // Massive twin-lobed iron-slag ankylosaur mace club (`iron`)
        symEllipsoid(0, 15.5, -42.5, 6.8, 4.6, 5.2, (x, y, z) => (
          y >= 18 ? pal.slagEdge(x, y, z) : pal.slagIron(x, y, z)
        ), 'iron');
        for (const s of [-1, 1]) {
          // Bold lateral iron-slag club spikes flaring outward
          spike([SYM_CX + s * 5.2, 15.5, -42.5], [SYM_CX + s * 11.8, 16.5, -42.5], 2.4, 1.35, (_x, _y, _z, t) => (
            t > 0.6 ? pal.slagTip : pal.slagEdge
          ), 'iron');
          // Rear diagonal iron mace spikes
          spike([SYM_CX + s * 3.5, 16.5, -45.0], [SYM_CX + s * 7.5, 20.0, -48.0], 2.0, 1.3, pal.slagEdge, 'iron');
        }
        // Central dorsal crown spike on tail club
        spike([SYM_CX, 19.0, -42.5], [SYM_CX, 25.5, -43.5], 2.2, 1.35, pal.slagTip, 'iron');
      });

      // 4-7. Four wide-stance short heavy armored drake pillar legs (`scale`, y = 0..2 grounded!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const cx = SYM_CX + s * 10.5;
        const xPivot = s < 0 ? -11 : 10;
        const xLo = s < 0 ? -16 : 4;
        const xHi = s < 0 ? -5 : 15;
        for (const [front, zBase] of [[true, 10], [false, -11]]) {
          const tag = (front ? 'F' : 'B') + side;
          part(`leg_${tag}`, 'torso', [xPivot, 13, zBase], [xLo, 0, zBase - 7], [xHi, 19, zBase + 8], 'scale', ({ limb, point }) => {
            limb(
              [
                { x: cx, y: 15.5, z: zBase, rxLat: 4.8, rxMed: 4.2, rFront: 4.8, rBack: 4.8 },
                { x: cx, y: 9.5, z: zBase + (front ? 0.6 : -1.4), rxLat: 4.0, rxMed: 3.6, rFront: 4.0, rBack: 4.0 },
                { x: cx, y: 3.5, z: zBase, rxLat: 3.7, rxMed: 3.4, rFront: 3.8, rBack: 3.6 },
              ],
              (x, y, z) => ({
                color: y >= 11 ? pal.hideDark(x, y, z) : pal.hideMid(x, y, z),
                mat: 'scale',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawStoutDrakeFoot(point, Math.round(cx), zBase + 1, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildVolcanicBeastEntry({
  id: ASSET_ID,
  name: '熔甲黑曜犰龙',
  nameEn: 'Cinder Magma-Shell Armadillo Drake',
  lore: '栖息于焦烬枯林深处的低伏重甲龙兽，五重层叠的黑曜石穹甲之间流淌着炽亮熔珀光缝，粗壮甲尾末端铸有沉重的带刺黑铁矿渣巨锤，横扫千钧。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'volcanic_cinder_badlands', 'caldera_rim'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'large_armored_drake',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.66, y: 0, z: -1.275 }),
    max: Object.freeze({ x: 0.66, y: 1.02, z: 1.275 }),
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
      tag: 'armadillo_drake_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.60, y: 0, z: -1.23 }),
        max: Object.freeze({ x: 0.60, y: 0.99, z: 1.23 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'creature', 'monster', 'volcanic', 'obsidian', 'armadillo', 'drake', 'quadruped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 11,
    maxHp: 280,
    ac: 20,
    speed: 11.0,
    abilities: { STR: 22, DEX: 11, CON: 23, INT: 5, WIS: 12, CHA: 9 },
    actions: ['iron_slag_tail_slam', 'molten_shell_roll', 'obsidian_tremor'],
    xpReward: 2900,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.45 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail_club', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.02, z: -0.68 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#161420', eyelidHex: '#292438' },
    mouth: { bone: 'head', lipHex: '#382d2d', backingHex: '#ff8c1a' },
    overlays: { eyeGlow01: 0.85, eyeGlowHex: '#ffa61f' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 40, elevationDeg: 24, primary: 'glaze', secondary: 'iron', fixed: 'emissive_rune' },
  buildVisual: buildCinderMagmaShellArmadilloDrakeVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
