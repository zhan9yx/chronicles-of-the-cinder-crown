/**
 * @file src/content/packs/fauna/ancient_runic_constructs_and_automatons/crt_auto_sunspire_bronze_walker_turret.js
 * Sunspire Bronze Walker Turret (`crt_auto_sunspire_bronze_walker_turret`).
 * Biome: `amber_canyon_badlands`, Polity: `neutral_clockwork_relic_expedition` (vs = 0.033m).
 *
 * Six-legged BotW-Guardian-inspired sandstone-and-bronze desert walker-construct
 * (`crustacean_arachnid`, 8 bones, 13 drawCalls):
 * - Terraced octagonal carved-sandstone chassis (`stone`) with armored dark-iron
 *   underbelly plates (`iron`), inlaid concentric bronze conduit rings (`brass`),
 *   and glowing amber waist power-channels (`emissive_rune`).
 * - Ornate stepped conical-dome turret (`head`) crowned by a bronze spire-ring
 *   and housing a crisp central 2x2 even-aligned amber-gold ocular lens
 *   (`emissive_rune`, 6x6 chamfered ring + 2x2 blazing core centered on x = 0.5).
 * - Six independent segmented articulated mechanical walker legs (`leg_FL`,
 *   `leg_FR`, `leg_ML`, `leg_MR`, `leg_BL`, `leg_BR`) rising dynamically into
 *   high angular elbows before plunging to heavy clawed anchor pads grounded
 *   2 vox thick at `y = 0..1` for alternating tripod locomotion.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  AUTOMATON_WALKER_ACTIONS,
  attachHexWalkerAnimator,
  buildAutomatonEntry,
  buildAutomatonRig,
  evenLo,
} from './automatonRigKit.js';

export const ASSET_ID = 'crt_auto_sunspire_bronze_walker_turret';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_clockwork_relic_expedition';
export const VOXEL_SIZE_METERS = 0.033;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['stone', 'brass', 'iron', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ancient_sunspire_walker',
  archetype: 'hexapod_guardian_turret',
  attackFlavor: 'pincer_crush',
  intelligenceTier: 'Instinct',
  dignityTier: 'SunspireBronzeWalkerTurret',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 1.0,
  moodTint: Object.freeze([1.0, 0.68, 0.12]),
});

// Even-aligned central ocular lens at x = -2..3, y = 26..31 (core 0..1, 28..29) -> symmetric around x = 0.5!
const EYE_Y = evenLo(28);
const EYE_Z_FRONT = 15;
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([+(-2.5 * VS).toFixed(4), +((EYE_Y - 2 - 22) * VS).toFixed(4), +((EYE_Z_FRONT - 3) * VS).toFixed(4)]),
      max: Object.freeze([+(0.5 * VS).toFixed(4), +((EYE_Y + 4 - 22) * VS).toFixed(4), +((EYE_Z_FRONT + 1) * VS).toFixed(4)]),
    }),
    center: Object.freeze([+(-1.0 * VS).toFixed(4), +((EYE_Y + 1 - 22) * VS).toFixed(4), +((EYE_Z_FRONT - 1) * VS).toFixed(4)]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffae1f',
    eyelidHex: '#7d5320',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([+(0.5 * VS).toFixed(4), +((EYE_Y - 2 - 22) * VS).toFixed(4), +((EYE_Z_FRONT - 3) * VS).toFixed(4)]),
      max: Object.freeze([+(3.5 * VS).toFixed(4), +((EYE_Y + 4 - 22) * VS).toFixed(4), +((EYE_Z_FRONT + 1) * VS).toFixed(4)]),
    }),
    center: Object.freeze([+(2.0 * VS).toFixed(4), +((EYE_Y + 1 - 22) * VS).toFixed(4), +((EYE_Z_FRONT - 1) * VS).toFixed(4)]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffae1f',
    eyelidHex: '#7d5320',
    nocturnal: true,
  }),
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
  strideHz: 0.88,
  sway: 0.025,
  lateral: 0.02,
  counter: 0.03,
  breathHz: 0.30,
  breath: 0.010,
  curiosity: 0.24,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'sunspire_walker_amber_awakened',
    look: Object.freeze({ form: 'amber_awakened', biome: BIOME_ID }),
    summaryZh: '曦塔赤铜行者炮台：砂岩阶梯穹顶、赤铜导能环、六足机械步架与烈珀中央独眼',
  }),
  Object.freeze({
    id: 'sunspire_walker_oasis_patina',
    look: Object.freeze({ form: 'oasis_patina', biome: 'desert_colonnade_ruins' }),
    summaryZh: '绿洲铜锈行者炮台：石灰华白砂岩穹塔、青绿铜锈节肢与苍蓝星光独眼',
  }),
]);

const P_AMBER = Object.freeze({
  sandDeep: paint('ashlar', 0x99734a, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  sandMid: paint('ashlar', 0xcfa46e, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  sandLit: paint('ashlar', 0xeed5a3, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.03 }),
  bronzeDeep: paint('metal', 0x4d3418, { variance: 0.05 }),
  bronzeMid: paint('metal', 0x9e6f31, { variance: 0.05 }),
  bronzeLit: paint('metal', 0xdbb058, { variance: 0.04 }),
  jointDark: paint('metal', 0x26211c, { variance: 0.04 }),
  ironDeep: paint('metal', 0x252429, { variance: 0.04 }),
  ironEdge: paint('metal', 0x5d5a63, { variance: 0.04 }),
  glowDeep: 0xb84806,
  glowMid: 0xffa014,
  glowCore: 0xfff5b8,
  bezelHex: 0x593d18,
});

const P_OASIS = Object.freeze({
  ...P_AMBER,
  sandDeep: paint('ashlar', 0x827d70, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  sandMid: paint('ashlar', 0xbcb5a2, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  sandLit: paint('ashlar', 0xded9c8, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.03 }),
  bronzeDeep: paint('metal', 0x2c4742, { variance: 0.05 }),
  bronzeMid: paint('metal', 0x4e8074, { variance: 0.05 }),
  bronzeLit: paint('metal', 0x8cb8a8, { variance: 0.04 }),
  glowDeep: 0x0b7380,
  glowMid: 0x1fd9d9,
  glowCore: 0xd9ffff,
  bezelHex: 0x27403b,
});

const WALKER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.16], ry: [-0.20, 0.20], rz: [-0.10, 0.10], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.22, 0.30], ry: [-0.60, 0.60], rz: [-0.10, 0.10], bend: 0.66 }),
});

// 6 symmetric radial legs centered around (0.5, 0) using exact L/R mirror around x = 0.5
const LEG_DEFS = Object.freeze([
  { name: 'leg_FL', side: -1, angleDeg: 128, hipR: 13.5, kneeR: 25.5, kneeY: 28.0, footR: 29.0 },
  { name: 'leg_FR', side: 1, angleDeg: 52, hipR: 13.5, kneeR: 25.5, kneeY: 28.0, footR: 29.0 },
  { name: 'leg_ML', side: -1, angleDeg: 180, hipR: 14.0, kneeR: 27.5, kneeY: 30.0, footR: 31.0 },
  { name: 'leg_MR', side: 1, angleDeg: 0, hipR: 14.0, kneeR: 27.5, kneeY: 30.0, footR: 31.0 },
  { name: 'leg_BL', side: -1, angleDeg: 232, hipR: 13.5, kneeR: 25.5, kneeY: 28.0, footR: 29.0 },
  { name: 'leg_BR', side: 1, angleDeg: 308, hipR: 13.5, kneeR: 25.5, kneeY: 28.0, footR: 29.0 },
]);

export function buildSunspireBronzeWalkerTurretVisual(ctx = {}) {
  const form = ctx.look?.form || 'amber_awakened';
  const pal = form === 'oasis_patina' ? P_OASIS : P_AMBER;

  return buildAutomatonRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'arachnid',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AUTOMATON_WALKER_ACTIONS,
    limits: WALKER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachHexWalkerAnimator,
    sculpt(part) {
      // 1. Torso: terraced sandstone chassis, bronze conduit rings, dark-iron underbelly & glowing waist ring (4 draws)
      part('torso', 'root', [0, 16, 0], [-18, 6, -18], [20, 26, 18], 'stone', ({ ellipsoid, runeRing, cylinder }) => {
        // Armored dark-iron underbelly reactor bowl
        ellipsoid(0.5, 11.5, 0.0, 11.5, 4.8, 11.5, (x, y, z) => (
          y <= 9 ? pal.ironDeep(x, y, z) : pal.ironEdge(x, y, z)
        ), 'iron');
        // Central downward glowing core plate on underbelly
        cylinder('y', 7, 10, 0.5, 0.0, 4.2, pal.glowMid, 'emissive_rune');
        cylinder('y', 7, 8, 0.5, 0.0, 2.2, pal.glowCore, 'emissive_rune');

        // Broad stepped carved-sandstone chassis deck carrying the 6 leg sockets
        for (let y = 12; y <= 21; y += 1) {
          const r = y <= 14 ? 15.2 : y <= 17 ? 16.0 : y <= 19 ? 14.8 : 13.4;
          cylinder('y', y, y, 0.5, 0.0, r, (x, _y, z) => {
            const dx = x - 0.5;
            const d = Math.hypot(dx, z);
            const ang = Math.atan2(z, dx);
            const flute = Math.sin(ang * 12) > 0.55;
            if (y === 15 || y === 19) return { color: pal.bronzeLit(x, y, z), mat: 'brass' };
            if (d > r - 1.4 && flute) return { color: pal.bronzeMid(x, y, z), mat: 'brass' };
            return y >= 18 ? pal.sandLit(x, y, z) : pal.sandMid(x, y, z);
          }, 'stone');
        }

        // Recessed glowing amber conduit ring wrapping waist chassis (`y = 16..17`, sleeker r=15.8 between bronze lips!)
        runeRing(0.5, 16.5, 0.0, 15.8, 13.6, 1, 'xz', (_x, _y, _z, ang) => (
          Math.cos(ang * 6) > 0.25 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');
        cylinder('y', 15, 15, 0.5, 0.0, 16.2, pal.bronzeLit, 'brass');
        cylinder('y', 18, 18, 0.5, 0.0, 15.6, pal.bronzeLit, 'brass');

        // Six bronze leg socket collars jutting horizontally out around waist ring
        for (const def of LEG_DEFS) {
          const rad = (def.angleDeg * Math.PI) / 180;
          const sx = 0.5 + Math.cos(rad) * 14.2;
          const sz = Math.sin(rad) * 14.2;
          ellipsoid(sx, 14.5, sz, 3.6, 3.2, 3.6, pal.bronzeMid, 'brass');
        }
      });

      // 2. Head: ornate BotW-Guardian stepped sandstone-and-bronze dome turret + central 2x2-aligned ocular lens (3 draws)
      part('head', 'torso', [0, 22, 0], [-16, 20, -16], [18, 46, 18], 'stone', ({ cylinder, runeRing, box, stampCentralOculus }) => {
        // Ornate stepped domed sandstone turret with carved vertical radial ribs & bronze tiers
        for (let y = 21; y <= 39; y += 1) {
          const t = (y - 21) / 18;
          const baseR = t < 0.18 ? 13.8 : 13.8 * Math.sqrt(Math.max(0.08, 1 - Math.pow((t - 0.12) / 0.92, 1.85)));
          cylinder('y', y, y, 0.5, 0.0, baseR, (x, _y, z) => {
            const dx = x - 0.5;
            const d = Math.hypot(dx, z);
            const ang = Math.atan2(z, dx);
            const isRib = Math.abs(Math.sin(ang * 6)) < 0.18;
            if (y === 21 || y === 22 || y === 34 || y === 35) return { color: pal.bronzeLit(x, y, z), mat: 'brass' };
            if (d > baseR - 1.5 && isRib) return { color: pal.bronzeMid(x, y, z), mat: 'brass' };
            if (Math.floor(y / 3) % 2 === 0 && d > baseR - 1.2) return pal.sandDeep(x, y, z);
            return t > 0.55 ? pal.sandLit(x, y, z) : pal.sandMid(x, y, z);
          }, 'stone');
        }

        // Glowing amber horizontal conduit ring around upper turret shoulder (quantized 2x2x2 blocks mirrored around x=0.5)
        for (let bz = -12; bz <= 12; bz += 2) {
          for (let bx = -12; bx <= 12; bx += 2) {
            const symDx = (bx + 0.5) - 0.5;
            const d = Math.hypot(symDx, bz + 0.5);
            if (d <= 11.8 && d >= 8.2) {
              const ang = Math.atan2(Math.abs(bz + 0.5), Math.abs(symDx));
              const col = Math.abs(Math.cos(ang * 4)) > 0.55 ? pal.glowCore : pal.glowMid;
              box(bx, 32, bz, bx + 1, 33, bz + 1, col, 'emissive_rune');
            }
          }
        }

        // Sculpted BotW-style crowning bronze apex spire & radial claw prongs
        cylinder('y', 39, 43, 0.5, 0.0, 4.6, pal.bronzeMid, 'brass');
        cylinder('y', 43, 45, 0.5, 0.0, 2.2, pal.bronzeLit, 'brass');
        for (let k = 0; k < 4; k += 1) {
          const ang = (k * Math.PI) / 2 + Math.PI / 4;
          const px = Math.round(0.5 + Math.cos(ang) * 4.8);
          const pz = Math.round(Math.sin(ang) * 4.8);
          box(px - 1, 36, pz - 1, px + 1, 41, pz + 1, pal.bronzeLit, 'brass');
        }

        // Projecting chamfered bronze aperture housing cylinder framing the front ocular lens (strictly behind zFront=15!)
        for (let dy = -3; dy <= 4; dy += 1) {
          for (let dx = -4; dx <= 5; dx += 1) {
            const isOuterCut = (dx <= -4 || dx >= 5) && (dy <= -3 || dy >= 4);
            if (isOuterCut) continue;
            const isRim = dx === -4 || dx === 5 || dy === -3 || dy === 4;
            box(dx, EYE_Y + dy, 9, dx, EYE_Y + dy, 14, isRim ? pal.bronzeLit : pal.bronzeDeep, 'brass');
          }
        }
        // Central glowing amber-gold ocular lens (even-aligned 2x2 hot core + 6x6 chamfered ring, zFront=15 odd!)
        stampCentralOculus(EYE_Y, EYE_Z_FRONT, 4, {
          mat: 'eye_luminous',
          bezelMat: 'brass',
          coreHex: pal.glowCore,
          midHex: pal.glowMid,
          deepHex: pal.glowDeep,
          bezelHex: pal.bezelHex,
        });
        // Recessed rear reactor exhaust louver & bronze radiator ribs so rear views stay crisp
        box(-2, 26, -14, 3, 27, -11, pal.glowMid, 'emissive_rune');
        for (const fx of [-4, -1, 2, 5]) {
          box(fx, 24, -14, fx, 31, -11, pal.bronzeDeep, 'brass');
        }
        box(-4, 24, -14, 5, 25, -12, pal.bronzeMid, 'brass');
        box(-4, 29, -14, 5, 30, -12, pal.bronzeLit, 'brass');
      });

      // 3-8. Six independent articulated mechanical walker legs (1 draw each: brass, grounded y = 0..1!)
      for (const def of LEG_DEFS) {
        const rad = (def.angleDeg * Math.PI) / 180;
        const ux = Math.cos(rad);
        const uz = Math.sin(rad);
        const hx = 0.5 + ux * def.hipR;
        const hz = uz * def.hipR;
        const kx = 0.5 + ux * def.kneeR;
        const kz = uz * def.kneeR;
        const fx = 0.5 + ux * def.footR;
        const fz = uz * def.footR;

        const xs = [hx, kx, fx];
        const zs = [hz, kz, fz];
        const xLo = Math.floor(Math.min(...xs) - 5);
        const xHi = Math.ceil(Math.max(...xs) + 5);
        const zLo = Math.floor(Math.min(...zs) - 5);
        const zHi = Math.ceil(Math.max(...zs) + 5);

        part(def.name, 'torso', [Math.round(hx), 14, Math.round(hz)], [xLo, 0, zLo], [xHi, 34, zHi], 'brass', ({ rod, ellipsoid, box }) => {
          // Segmented coxa -> high arching knee elbow -> tapered shin -> anchor ankle
          rod(
            [
              [hx, 14.5, hz, 2.7],
              [0.5 + ux * ((def.hipR + def.kneeR) * 0.5), 22.5, uz * ((def.hipR + def.kneeR) * 0.5), 2.3],
              [kx, def.kneeY, kz, 2.8],
              [0.5 + ux * (def.kneeR + 2.4), 15.0, uz * (def.kneeR + 2.4), 2.1],
              [fx, 2.5, fz, 1.85],
            ],
            (x, y, z, t) => {
              // Accordion-ribbed Guardian mechanical ring joints alternating dark iron-toned & bright bronze
              const seg = Math.floor(t * 14);
              if (seg % 2 === 0 && t > 0.08 && t < 0.92) return pal.jointDark(x, y, z);
              return t > 0.35 && t < 0.55 ? pal.bronzeLit(x, y, z) : pal.bronzeMid(x, y, z);
            },
            'brass',
          );
          // Prominent rounded mechanical bronze knee hinge cap
          ellipsoid(kx, def.kneeY, kz, 3.2, 3.0, 3.2, (x, y, z) => (
            y >= def.kneeY + 1.5 ? pal.bronzeLit(x, y, z) : pal.bronzeDeep(x, y, z)
          ), 'brass');
          // Heavy grounded mechanical tripod foot pad (2 vox thick at y = 0..1!)
          const ifx = Math.round(fx);
          const ifz = Math.round(fz);
          box(ifx - 3, 0, ifz - 3, ifx + 3, 1, ifz + 3, (x, y, z) => (
            Math.abs(x - ifx) === 3 || Math.abs(z - ifz) === 3 ? pal.bronzeLit(x, y, z) : pal.jointDark(x, y, z)
          ), 'brass');
          // Secondary upward toe brace linking ankle firmly into foot pad
          box(ifx - 2, 2, ifz - 2, ifx + 2, 3, ifz + 2, pal.bronzeMid, 'brass');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAutomatonEntry({
  id: ASSET_ID,
  name: '曦塔赤铜行者炮台',
  nameEn: 'Sunspire Bronze Walker Turret',
  lore: '巡游于琥珀赤峡古代列柱遗迹的六足机械炮台构装体。阶梯状砂岩穹顶嵌着青铜导能环与烈珀中央独眼，六条分节铜铁步足支撑着它越过砂岩裂谷。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'desert_colonnade_ruins', 'sunspire_obelisk_plaza'],
  tier: 4,
  rigCategory: 'arachnid',
  sizeTier: 'huge_walker_turret',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.1385, y: 0, z: -0.8745 }),
    max: Object.freeze({ x: 1.1385, y: 1.518, z: 0.8745 }),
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
      tag: 'sunspire_bronze_walker_turret_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.15, y: 0, z: -0.86 }),
        max: Object.freeze({ x: 1.15, y: 1.52, z: 0.86 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'construct', 'automaton', 'ancient_ruin', 'walker', 'turret', 'desert', 'arachnid', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 4,
    rewardCategory: 'armor_relic',
    climateTags: ['arid', 'desert_ruin'],
    sourceEventTags: ['desert_colonnade_boss', 'ancient_walker_ambush'],
  },
  combatStats: {
    level: 11,
    maxHp: 390,
    ac: 19,
    speed: 10.5,
    abilities: { STR: 22, DEX: 12, CON: 22, INT: 10, WIS: 16, CHA: 6 },
    actions: ['ocular_solar_beam', 'hexapod_clamp_crush', 'turret_sweep'],
    xpReward: 2950,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.48 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'oculus', parentBoneId: 'head', position: Object.freeze({ x: 0.0165, y: 0.231, z: 0.495 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: AUTOMATON_WALKER_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4d3418', eyelidHex: '#996b2e' },
    mouth: { bone: 'head', lipHex: '#996b2e', backingHex: '#252429' },
    overlays: { eyeGlow01: 1.0, eyeGlowHex: '#ffae1f' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 22, primary: 'stone', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildSunspireBronzeWalkerTurretVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
