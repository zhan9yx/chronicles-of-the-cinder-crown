/**
 * @file src/content/packs/fauna/steppe_and_canyon_wild_beasts/crt_canyon_redscale_giant_pangolin.js
 * Canyon Redscale Giant Pangolin (`crt_canyon_redscale_giant_pangolin`).
 * Biome: `amber_canyon_badlands` (vs = 0.03m).
 *
 * Armored terracotta-and-copper canyon giant pangolin (`quadruped`, 7 bones, 14 drawCalls):
 * - Low hunched arched torso shingled with true physically stepped overlapping
 *   terraced mineral chevron scales (`scale`, `tile`) flaring out row by row
 *   over a warm sandy-ochre armored belly (`fur`).
 * - Sleek narrow tapering conical snout armored with shingled brow plates
 *   (`scale`) and symmetric lateral warm amber-gold `eye_cornea` eyes.
 * - Massive broad flattened tapering plated tail (`scale`) extending nearly
 *   body-length behind the hunched rump with stepped chevron armor plates.
 * - Stout armored digging legs ending in huge curved pale-ivory mineral shovel
 *   claws (`ashlar`, 2 vox wide fanned toes grounded flat at y = 0..2).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildSteppeBeastEntry,
  buildSteppeBeastRig,
} from './steppeBeastsRigKit.js';

export const ASSET_ID = 'crt_canyon_redscale_giant_pangolin';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'tile', 'fur', 'ashlar', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'pholidota_mineral_beast',
  archetype: 'armored_digger',
  intelligenceTier: 'Instinct',
  dignityTier: 'CanyonTerracedPangolin',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.96, 0.72, 0.22]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.21, -0.03, 0.21]),
      max: Object.freeze([-0.12, 0.03, 0.27]),
    }),
    center: Object.freeze([-0.165, 0, 0.24]),
    facing: Object.freeze([-0.86, 0, 0.5]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f0b237',
    eyelidHex: '#4f2414',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, -0.03, 0.21]),
      max: Object.freeze([0.21, 0.03, 0.27]),
    }),
    center: Object.freeze([0.165, 0, 0.24]),
    facing: Object.freeze([0.86, 0, 0.5]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f0b237',
    eyelidHex: '#4f2414',
    nocturnal: true,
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
  archetype: 'quadruped',
  anatomicalPreset: 'canine',
  bendSign: -1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.05,
  sway: 0.032,
  lateral: 0.022,
  counter: 0.028,
  tailLag: 0.72,
  crestLag: 0.18,
  breathHz: 0.32,
  breath: 0.01,
  curiosity: 0.24,
  windup: 0.4,
  strike: 0.16,
  recovery: 0.46,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'pangolin_terracotta_copper',
    look: Object.freeze({ form: 'terracotta_copper', biome: BIOME_ID }),
    summaryZh: '红岩铜鳞巨穿山甲：赤陶阶梯矿鳞、赤铜亮边、沙黄腹甲与象牙掘爪',
  }),
  Object.freeze({
    id: 'pangolin_redstone_bronze',
    look: Object.freeze({ form: 'redstone_bronze', biome: 'red_mesa' }),
    summaryZh: '铁石古铜巨穿山甲：深铁锈红重甲、古铜脊棱、岩灰腹皮与白垩铲爪',
  }),
]);

const P_TERRACOTTA = Object.freeze({
  scaleDark: paint('ashlar', 0x522112, { variance: 0.05 }),
  scaleBase: paint('ashlar', 0x8f3a1e, { variance: 0.05 }),
  scaleTerra: paint('ashlar', 0xb8522a, { variance: 0.05 }),
  copperEdge: paint('metal', 0xd98043, { variance: 0.04 }),
  tileRidge: paint('ashlar', 0xc94f2b, { variance: 0.05 }),
  tileDark: paint('ashlar', 0x7a2b17, { variance: 0.04 }),
  bellyLit: paint('fur', 0xcfa97e, { variance: 0.04 }),
  bellyShade: paint('fur', 0x99734e, { variance: 0.05 }),
  noseDark: 0x2b170e,
  clawRoot: paint('ashlar', 0x99876e, { variance: 0.04 }),
  clawTip: paint('ashlar', 0xe8ddc8, { variance: 0.03 }),
  eyeIris: 0xf0b237,
  eyePupil: 0x1c1108,
  eyeGlint: 0xfff6d6,
});

const P_REDSTONE = Object.freeze({
  ...P_TERRACOTTA,
  scaleDark: paint('ashlar', 0x3b1812, { variance: 0.05 }),
  scaleBase: paint('ashlar', 0x6b281c, { variance: 0.05 }),
  scaleTerra: paint('ashlar', 0x8c3926, { variance: 0.05 }),
  copperEdge: paint('metal', 0xb87a3d, { variance: 0.04 }),
  tileRidge: paint('ashlar', 0x9e3824, { variance: 0.05 }),
  bellyLit: paint('fur', 0xa6917d, { variance: 0.04 }),
  bellyShade: paint('fur', 0x73604e, { variance: 0.05 }),
  clawTip: paint('ashlar', 0xcfc9bf, { variance: 0.03 }),
});

const PANGOLIN_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.16, 0.16], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.3 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.4], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.6 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.32], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.64 }),
});

function torsoCrossSection(z) {
  // Low-slung strongly arched hunched pangolin back rising over mid-back/hips (z in [-16..20])
  const u = (z + 16) / 36; // 0 = rear rump, 1 = shoulders
  const arch = Math.sin(Math.pow(u, 0.9) * Math.PI);
  const cy = 14.5 + arch * 6.0;
  const rx = 7.4 + arch * 6.2;
  const ryTop = 6.2 + arch * 7.8;
  const ryBot = 4.6 + arch * 3.6;
  return { cy, rx, ryTop, ryBot };
}

function attachPangolinMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const head = handle.joints.head;
    const tail = handle.joints.tail;
    const torso = handle.joints.torso;
    if (clip === 'idle' || clip === 'guard') {
      if (head) {
        head.rotation.y = 0.16 * Math.sin(t * 1.1);
        head.rotation.x = 0.08 * Math.sin(t * 1.9);
      }
      if (tail) tail.rotation.y = 0.18 * Math.sin(t * 1.4);
    } else if (clip === 'attack' || clip === 'special') {
      if (tail) tail.rotation.y = 0.42 * Math.sin(actionT * 5.6);
      if (torso) torso.rotation.y = -0.14 * Math.sin(actionT * 5.6);
    } else if (clip === 'sleep') {
      if (head) head.rotation.x = 0.42;
      if (tail) tail.rotation.x = -0.22;
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

export function buildCanyonRedscaleGiantPangolinVisual(ctx = {}) {
  const form = ctx.look?.form || 'terracotta_copper';
  const pal = form === 'redstone_bronze' ? P_REDSTONE : P_TERRACOTTA;

  return buildSteppeBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: PANGOLIN_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachPangolinMotion,
    sculpt(part) {
      // 1. Hunched arched pangolin torso shingled with stepped terraced mineral chevron scales (3 draws: scale, tile, fur)
      part('torso', 'root', [0, 21, 0], [-18, 9, -20], [18, 42, 24], 'scale', ({ point }) => {
        for (let z = -16; z <= 20; z += 1) {
          const { cy, rx, ryTop, ryBot } = torsoCrossSection(z);
          for (let y = Math.floor(cy - ryBot - 2); y <= Math.ceil(cy + ryTop + 3.5); y += 1) {
            const dy = y - cy;
            const ry = dy >= 0 ? ryTop : ryBot;
            for (let x = Math.floor(-rx - 3.5); x <= Math.ceil(rx + 3.5); x += 1) {
              const norm = Math.hypot(x / rx, dy / ry);
              const isShellArc = dy >= -ryBot * 0.25;
              if (!isShellArc) {
                if (norm <= 0.96) {
                  const col = dy < -ryBot * 0.65 ? pal.bellyShade(x, y, z) : pal.bellyLit(x, y, z);
                  point(x, y, z, col, 'fur');
                }
                continue;
              }
              // Bold wide terraced mineral chevron scale tiles stepping outward toward the rear (-Z)!
              const theta = Math.atan2(x, Math.max(0.5, dy + 1.5)); // [-pi/2 .. pi/2] across dorsal dome
              const zChevron = z + Math.abs(theta) * 2.4;
              const rowIdx = Math.floor(zChevron / 5.2);
              const rowPhase = (((zChevron % 5.2) + 5.2) % 5.2) / 5.2; // 0 = rear lip, 1 = tucked front edge
              const angCell = ((theta + 1.8) * 2.1 + (rowIdx % 2) * 0.5);
              const colIdx = Math.floor(angCell);
              const colPhase = Math.abs((angCell - colIdx) - 0.5) * 2.0; // 0 = center keel, 1 = side seam
              // Physically protruding stepped lip anchored continuously to core shell (6-connected!)
              const scaleLift = (rowPhase < 0.78 ? (1.0 - rowPhase / 0.78) : 0) * (1.0 - colPhase * 0.35) * 1.4;
              const maxR = 1.0 + scaleLift / Math.max(4.5, rx);
              if (norm <= maxR) {
                const isLip = rowPhase < 0.28 && norm > 0.88;
                const isCrevice = rowPhase > 0.86 || colPhase > 0.88;
                const isDorsalRidge = Math.abs(x) <= 2.6 && dy > ryTop * 0.5;
                if (isDorsalRidge && !isCrevice) {
                  point(x, y, z, isLip ? pal.copperEdge(x, y, z) : (rowIdx % 2 === 0 ? pal.tileRidge(x, y, z) : pal.tileDark(x, y, z)), 'tile');
                } else if (isCrevice) {
                  point(x, y, z, pal.scaleDark(x, y, z), 'scale');
                } else if (isLip) {
                  point(x, y, z, pal.copperEdge(x, y, z), 'scale');
                } else {
                  point(x, y, z, (rowIdx + colIdx) % 2 === 0 ? pal.scaleTerra(x, y, z) : pal.scaleBase(x, y, z), 'scale');
                }
              }
            }
          }
        }
      });

      // 2. Sleek narrow armored conical snout & shingled brow helmet + lateral amber eyes (2 draws: scale, eye_cornea)
      part('head', 'torso', [0, 17, 19], [-10, 8, 14], [10, 28, 42], 'scale', ({ sweep, ellipsoid, placeSymmetricEyePair }) => {
        sweep(
          [
            { x: 0, y: 17.5, z: 18.0, rx: 5.8, ry: 5.4 },
            { x: 0, y: 17.2, z: 23.5, rx: 5.0, ry: 4.5 },
            { x: 0, y: 16.0, z: 29.0, rx: 3.9, ry: 3.6 },
            { x: 0, y: 14.5, z: 34.0, rx: 2.6, ry: 2.5 },
            { x: 0, y: 12.8, z: 38.0, rx: 1.7, ry: 1.6 },
          ],
          (x, y, z) => {
            const row = Math.floor(z / 3.4);
            const isTop = y >= 16.2 - (z - 22) * 0.18;
            if (z >= 37.5) return { color: pal.noseDark, mat: 'scale' };
            if (!isTop) return { color: pal.scaleDark(x, y, z), mat: 'scale' };
            return { color: row % 2 === 0 ? pal.scaleTerra(x, y, z) : (z % 4 === 0 ? pal.copperEdge(x, y, z) : pal.scaleBase(x, y, z)), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );
        // Small hooded lateral ear ridges tucked cleanly behind eyes
        for (const s of [-1, 1]) {
          ellipsoid(s * 5.2, 19.0, 22.5, 1.4, 2.0, 1.8, pal.scaleDark, 'scale');
        }
        // Symmetric lateral warm amber-gold `eye_cornea` eyes (depth=3 for proud symmetry at LOD0 & LOD1!)
        placeSymmetricEyePair({
          xEven: 4,
          yEven: 16,
          zEven: 26,
          width: 2,
          height: 2,
          depth: 3,
          face: 'x',
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_cornea',
        });
      });

      // 3. Massive broad flattened tapering plated pangolin tail with stepped chevron mineral armor (1 draw: scale)
      part('tail', 'torso', [0, 14, -14], [-14, 5, -54], [14, 26, -10], 'scale', ({ point }) => {
        for (let z = -50; z <= -12; z += 1) {
          const t = (z + 50) / 38; // 0 = tip, 1 = thick rump base
          const rx = 2.2 + Math.pow(t, 0.85) * 7.6;
          const ryTop = 1.9 + Math.pow(t, 0.9) * 5.6;
          const ryBot = 1.4 + Math.pow(t, 0.9) * 3.4;
          const cy = 8.4 + Math.pow(t, 1.1) * 6.4;
          const rowIdx = Math.floor((z + 50) / 5.0);
          const rowPhase = (((z + 50) % 5.0) + 5.0) % 5.0 / 5.0;

          for (let y = Math.floor(cy - ryBot - 1); y <= Math.ceil(cy + ryTop + 2.5); y += 1) {
            const dy = y - cy;
            const ry = dy >= 0 ? ryTop : ryBot;
            for (let x = Math.floor(-rx - 2); x <= Math.ceil(rx + 2); x += 1) {
              const norm = Math.hypot(x / rx, dy / ry);
              const lift = dy >= 0 ? (1.0 - rowPhase) * 1.45 : 0;
              if (norm <= 1.0 + lift / Math.max(2.5, rx)) {
                const isCrevice = dy >= 0 && rowPhase > 0.84;
                const isLip = dy >= 0 && rowPhase < 0.24 && norm > 0.82;
                const isSideKeel = Math.abs(x) >= rx * 0.72 && dy >= -0.5 && dy <= 1.5;
                if (isCrevice || dy < -ryBot * 0.5) {
                  point(x, y, z, pal.scaleDark(x, y, z), 'scale');
                } else if (isLip || isSideKeel) {
                  point(x, y, z, pal.copperEdge(x, y, z), 'scale');
                } else {
                  point(x, y, z, (rowIdx + Math.floor(x / 3)) % 2 === 0 ? pal.scaleTerra(x, y, z) : pal.scaleBase(x, y, z), 'scale');
                }
              }
            }
          }
        }
      });

      // 4-7. Stout armored digging limbs with HUGE curved pale-ivory shovel claws (2 draws each: scale, ashlar)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 12], [false, -10]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * (front ? 8.2 : 7.8);
          part(`leg_${tag}`, 'torso', [xHip, 14, zBase], [xHip - 7, 0, zBase - 7], [xHip + 7, 22, zBase + 13], 'scale', ({ limb, box, rod }) => {
            limb(
              [
                { x: xHip, y: 15.5, z: zBase, rxLat: 4.8, rxMed: 3.9, rFront: 4.8, rBack: 4.8 },
                { x: xHip, y: 9.5, z: zBase + (front ? 0.8 : -1.2), rxLat: 4.0, rxMed: 3.5, rFront: 4.0, rBack: 4.0 },
                { x: xHip, y: 3.5, z: zBase + 1.0, rxLat: 3.6, rxMed: 3.2, rFront: 3.9, rBack: 3.3 },
              ],
              (x, y, z) => ({
                color: Math.floor(y / 3) % 2 === 0 ? pal.scaleTerra(x, y, z) : pal.scaleBase(x, y, z),
                mat: 'scale',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Grounded broad scaled foot pad y = 0..2
            box(Math.round(xHip - 3), 0, zBase - 2, Math.round(xHip + 3), 2, zBase + 4, (x, y, z) => (
              y === 0 ? pal.scaleDark(x, y, z) : pal.scaleBase(x, y, z)
            ), 'scale');

            // Curved pale-ivory mineral digging claws arcing downward toward earth
            const clawOffsets = front ? [-2.4, 0, 2.4] : [-1.8, 1.8];
            const clawReach = front ? 6.6 : 3.4;
            for (const cx of clawOffsets) {
              rod(
                [
                  [xHip + cx, 2.3, zBase + 3.4, 1.3],
                  [xHip + cx, 1.8, zBase + 3.4 + clawReach * 0.55, 1.15],
                  [xHip + cx, 0.5, zBase + 3.4 + clawReach, 0.9],
                ],
                (_x, _y, _z, t) => (t > 0.45 ? pal.clawTip : pal.clawRoot),
                'ashlar',
              );
            }
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildSteppeBeastEntry({
  id: ASSET_ID,
  name: '红岩赤鳞巨穿山甲',
  nameEn: 'Canyon Redscale Giant Pangolin',
  lore: '掘洞于琥珀峡谷赤砂岩壁的重甲异兽。拱背层叠错落如阶梯陶瓦的赤陶与赤铜矿鳞，宽扁厚重长尾拖扫红尘，粗壮前爪生着弧弯象牙掘铲，可轻易刨开坚硬岩层。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  tier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'large_armored_beast',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.435, y: 0, z: -1.35 }),
    max: Object.freeze({ x: 0.435, y: 1.08, z: 1.35 }),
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
      tag: 'redscale_pangolin_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.48, y: 0, z: -1.5 }),
        max: Object.freeze({ x: 0.48, y: 1.14, z: 1.2 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5700,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'pangolin', 'armored', 'canyon', 'terracotta', 'quadruped', BIOME_ID],
  combatStats: {
    level: 5,
    maxHp: 118,
    ac: 17,
    speed: 9.5,
    abilities: { STR: 18, DEX: 10, CON: 19, INT: 3, WIS: 12, CHA: 6 },
    actions: ['terracotta_tail_sweep', 'digging_claw_rend', 'mineral_curl_guard'],
    xpReward: 680,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail_tip', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: -0.18, z: -1.02 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#522112', eyelidHex: '#8f3a1e' },
    mouth: { bone: 'head', lipHex: '#522112', backingHex: '#2b170e' },
    overlays: { eyeGlow01: 0.24, eyeGlowHex: '#f0b237' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 22, primary: 'scale', secondary: 'tile', fixed: 'ashlar' },
  buildVisual: buildCanyonRedscaleGiantPangolinVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
