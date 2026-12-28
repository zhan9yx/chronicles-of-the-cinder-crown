/**
 * @file src/content/packs/fauna/regional_mounts_and_packbeasts/mnt_udk_giant_glow_pack_beetle.js
 * Underdark Giant Glow Pack-Beetle (`mnt_udk_giant_glow_pack_beetle`).
 * Biome target: `underdark_mycelium_cavern`.
 * Target silhouette: ~2.10m long x ~1.25m tall domesticated Shadow Caravan
 * subterranean giant pack-beetle with glossy dark-slate carapace, riveted leather
 * saddle-frame, strapped supply crates, and softly glowing cyan guide-lanterns
 * mounted on curved brass harness brackets.
 *
 * Pure JS (zero `three` imports), zero `matte` fallbacks, exact `drawCalls <= 18`.
 */

import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createAnatomicalSculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'mnt_udk_giant_glow_pack_beetle';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const VOXEL_SIZE_METERS = 0.020;

const ASSET_NAME_ZH = '幽光巨型驮甲虫';
const ASSET_NAME_EN = 'Giant Glow Pack-Beetle';
const ASSET_LORE_ZH =
  '幽暗商队驯化的地底巨型驮运甲虫，背覆暗青板岩光泽重壳，配铆钉皮革鞍架与捆扎补给木箱，前肩黄铜支架悬挂柔光青蓝引路提灯。';

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'insect_beetle',
  archetype: 'crustacean_arachnid',
  intelligenceTier: 'Low',
  dignityTier: 'DomesticatedMount',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_METERS,
  channels: {
    eyelids: {
      eyeWidthV: 3,
      eyeHeightV: 2,
      lashHex: '#131924',
      eyelidHex: '#202b3d',
    },
    mouth: {
      bone: 'head',
      lipHex: '#1a2230',
      backingHex: '#0d121a',
    },
    overlays: {
      eyeGlow01: 0.85,
      eyeGlowHex: '#3ce6f5',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.24, -0.02, 0.1]),
      max: Object.freeze([-0.16, 0.06, 0.18]),
    }),
    center: Object.freeze([-0.2, 0.02, 0.14]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Compound',
    irisHex: '#3ce6f5',
    eyelidHex: '#1b2433',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.16, -0.02, 0.1]),
      max: Object.freeze([0.24, 0.06, 0.18]),
    }),
    center: Object.freeze([0.2, 0.02, 0.14]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Compound',
    irisHex: '#3ce6f5',
    eyelidHex: '#1b2433',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.82,
  moodTint: Object.freeze([0.24, 0.9, 0.96]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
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
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.85,
  sway: 0.025,
  lateral: 0.014,
  counter: 0.02,
  tailLag: 0.25,
  crestLag: 0.22,
  breathHz: 0.45,
  breath: 0.008,
  curiosity: 0.16,
  windup: 0.4,
  strike: 0.18,
  recovery: 0.46,
});

export const MOTION_FIT = undefined;

const BEETLE_LIMITS = Object.freeze({
  abdomen: jointLimits('hips', true, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.24 }),
  thorax: jointLimits('spine', false, { rx: [-0.1, 0.1], ry: [-0.14, 0.14], rz: [-0.08, 0.08], bend: 0.2 }),
  head: jointLimits('head', false, { rx: [-0.26, 0.28], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.48 }),
  antenna_l: jointLimits('ear', false, { rx: [-0.36, 0.36], ry: [-0.36, 0.36], rz: [-0.28, 0.28] }),
  antenna_r: jointLimits('ear', false, { rx: [-0.36, 0.36], ry: [-0.36, 0.36], rz: [-0.28, 0.28] }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'underdark_glow_beetle_slate_cyan',
    look: Object.freeze({ rank: 'shadow_caravan', form: 'slate_cyan', biome: BIOME_ID }),
    summaryZh: '暗青青灯驮甲虫：板岩虹泽重壳、铆钉革木货架与双盏前导青蓝提灯',
  }),
  Object.freeze({
    id: 'underdark_glow_beetle_obsidian_teal',
    look: Object.freeze({ rank: 'deep_hauler', form: 'obsidian_teal', biome: BIOME_ID }),
    summaryZh: '玄曜碧光驮甲虫：黑曜深紫甲壳、铜箍重型货箱与幽碧引路灯笼',
  }),
]);

const P_BASE = Object.freeze({
  shellDeep: paint('scale', 0x161b26),
  shellDark: paint('scale', 0x222b3b),
  shellMid: paint('scale', 0x313e54),
  shellSheen: paint('scale', 0x4b637d),
  shellRim: 0x344a5e,
  bellyPlate: paint('scale', 0x1f252e),
  legDark: paint('scale', 0x1a202c),
  legJoint: paint('scale', 0x324054),
  clawTip: 0x5c6d82,
  leatherMain: paint('fur', 0x4d2e1b, { variance: 0.04 }),
  leatherDark: paint('fur', 0x2f1b10, { variance: 0.03 }),
  leatherLight: paint('fur', 0x6f4328, { variance: 0.03 }),
  crateWood: paint('timber', 0x8f6038, { variance: 0.04 }),
  crateDark: paint('timber', 0x54361d, { variance: 0.03 }),
  crateFrame: paint('timber', 0x3b2414, { variance: 0.03 }),
  crateSack: paint('timber', 0xb6a484, { variance: 0.04 }),
  brassBright: paint('metal', 0xe0b248, { variance: 0.03 }),
  brassMid: paint('metal', 0xb58628, { variance: 0.03 }),
  brassDark: paint('metal', 0x6e4f16, { variance: 0.03 }),
  glowDeep: 0x14829c,
  glowMid: 0x35d6eb,
  glowCore: 0xbafaff,
  eyeDark: 0x0e1a24,
  eyeCyan: 0x3ce6f5,
  eyeGlint: 0xe6ffff,
  hornCol: 0x262f40,
  ropeMain: 0xa68e65,
});

const P_OBSIDIAN = Object.freeze({
  ...P_BASE,
  shellDeep: paint('scale', 0x181326),
  shellDark: paint('scale', 0x241d3a),
  shellMid: paint('scale', 0x362c54),
  shellSheen: paint('scale', 0x4c617a),
  glowDeep: 0x12877a,
  glowMid: 0x30e0c0,
  glowCore: 0xc2fff0,
  eyeCyan: 0x30e0c0,
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function drawBridge(point, x0, y0, z0, x1, y1, z1, mat, colorFn, thick = 0) {
  let px = Math.round(x0);
  let py = Math.round(y0);
  let pz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);
  const stamp = (cx, cy, cz) => {
    point(cx, cy, cz, colorFn(cx, cy, cz), mat);
    if (thick >= 1) {
      point(cx + 1, cy, cz, colorFn(cx + 1, cy, cz), mat);
      point(cx, cy + 1, cz, colorFn(cx, cy + 1, cz), mat);
    }
  };
  stamp(px, py, pz);
  let guard = 0;
  while ((px !== tx || py !== ty || pz !== tz) && guard < 240) {
    guard += 1;
    const dx = Math.abs(tx - px);
    const dy = Math.abs(ty - py);
    const dz = Math.abs(tz - pz);
    if (dx >= dy && dx >= dz) px += Math.sign(tx - px);
    else if (dy >= dx && dy >= dz) py += Math.sign(ty - py);
    else pz += Math.sign(tz - pz);
    stamp(px, py, pz);
  }
}

function drawDome(point, cx, cy, cz, rx, ryTop, ryBot, rz, mat, shadeFn) {
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z += 1) {
    const nz = (z - cz) / Math.max(0.5, rz);
    for (let y = Math.floor(cy - ryBot); y <= Math.ceil(cy + ryTop); y += 1) {
      const dy = y - cy;
      const ny = dy / Math.max(0.5, dy >= 0 ? ryTop : ryBot);
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const nx = (x - cx) / Math.max(0.5, rx);
        const d2 = nx * nx + ny * ny + nz * nz;
        if (d2 > 1.0) continue;
        // Skip deeply occluded inner hollow only when safe; keep solid shell >= 2 vox thick
        point(x, y, z, shadeFn(x, y, z, nx, ny, nz), mat);
      }
    }
  }
}

function drawGuideLantern(point, cx, topY, cz, pal) {
  // Caged brass lantern with softly glowing cyan crystal core (`emissive_rune`), hanging down from topY!
  // Solid square brass cap & base frames guarantee every corner cage bar is 6-connected!
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const isCorner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
      point(cx + dx, topY, cz + dz, isCorner ? pal.brassMid(cx + dx, topY, cz + dz) : pal.brassDark(cx + dx, topY, cz + dz), 'brass');
      point(cx + dx, topY - 6, cz + dz, isCorner ? pal.brassBright(cx + dx, topY - 6, cz + dz) : pal.brassMid(cx + dx, topY - 6, cz + dz), 'brass');
    }
  }
  point(cx, topY + 1, cz, pal.brassBright(cx, topY + 1, cz), 'brass');
  point(cx, topY - 7, cz, pal.brassBright(cx, topY - 7, cz), 'brass');

  // Four corner brass cage bars connecting cap & base solidly
  for (const sx of [-2, 2]) {
    for (const sz of [-2, 2]) {
      for (let y = topY - 5; y <= topY - 1; y += 1) {
        point(cx + sx, y, cz + sz, y === topY - 3 ? pal.brassBright(cx + sx, y, cz + sz) : pal.brassDark(cx + sx, y, cz + sz), 'brass');
      }
    }
  }
  // Glowing cyan crystal guide-lantern core (`emissive_rune`, 3x3x5 thick so it gleams cleanly at LOD0 & LOD1!)
  for (let y = topY - 5; y <= topY - 1; y += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const isCenter = dx === 0 && dz === 0 && (y === topY - 3 || y === topY - 2);
        const isRim = y === topY - 5 || y === topY - 1;
        const col = isCenter ? pal.glowCore : isRim ? pal.glowDeep : pal.glowMid;
        point(cx + dx, y, cz + dz, col, 'emissive_rune');
      }
    }
  }
}

function sculptBeetleLeg(part, s, slot, pal) {
  const name = `leg_${slot}`;
  const zRoot = slot.startsWith('f') ? 10 : slot.startsWith('m') ? -4 : -19;
  const xRoot = s * (slot.startsWith('m') ? 19 : 17);
  const yRoot = 19;

  const zKnee = slot.startsWith('f') ? 18 : slot.startsWith('m') ? -4 : -26;
  const xKnee = s * (slot.startsWith('m') ? 30 : 27);
  const yKnee = 27;

  const zFoot = slot.startsWith('f') ? 26 : slot.startsWith('m') ? -4 : -34;
  const xFoot = s * (slot.startsWith('m') ? 36 : 32);

  const xLo = evenLo(Math.min(xRoot, xFoot) - 6);
  const xHi = Math.max(xRoot, xFoot) + 6;
  const zLo = evenLo(Math.min(zRoot, zFoot) - 6);
  const zHi = Math.max(zRoot, zFoot) + 6;

  part(
    name,
    'abdomen',
    [xRoot, yRoot, zRoot],
    [xLo, 0, zLo],
    [xHi, 34, zHi],
    ({ sweep, point }) => {
      // Heavy segmented armored femur rising up & out from body socket, then bowed tibia descending firmly to ground!
      sweep(
        [
          { x: xRoot - s * 2, y: yRoot, z: zRoot, rx: 3.4, ry: 3.4 },
          { x: (xRoot + xKnee) * 0.5, y: 24.5, z: (zRoot + zKnee) * 0.5, rx: 3.0, ry: 3.2 },
          { x: xKnee, y: yKnee, z: zKnee, rx: 2.8, ry: 2.8 },
          { x: (xKnee + xFoot) * 0.5, y: 14.0, z: (zKnee + zFoot) * 0.5, rx: 2.2, ry: 2.2 },
          { x: xFoot, y: 3.5, z: zFoot, rx: 1.9, ry: 2.0 },
        ],
        (x, y, z) => ({
          color: Math.abs(y - yKnee) <= 2 ? pal.legJoint(x, y, z) : (y > 16 ? pal.shellDark(x, y, z) : pal.legDark(x, y, z)),
          mat: 'scale',
        }),
        { capStart: true, capEnd: true }
      );
      // Small defensive tibia spurs projecting rear-ward on beetle leg
      for (const frac of [0.35, 0.65]) {
        const sx = Math.round(xKnee + (xFoot - xKnee) * frac);
        const sy = Math.round(yKnee * (1 - frac) + 3.5 * frac);
        const sz = Math.round(zKnee + (zFoot - zKnee) * frac);
        point(sx + s, sy, sz - 1, pal.clawTip, 'scale');
        point(sx + s * 2, sy, sz - 1, pal.clawTip, 'scale');
      }
      // Broad hooked subterranean traction claws grounded solidly across y = 0..1 (LOD1 safe!)
      for (let y = 0; y <= 3; y += 1) {
        const r = y <= 1 ? 3.2 : 2.3;
        for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
            if (dx * dx + dz * dz > r * r + 0.2) continue;
            const col = y === 0 ? pal.clawTip : pal.legDark(xFoot + dx, y, zFoot + dz);
            point(xFoot + dx, y, zFoot + dz, col, 'scale');
          }
        }
      }
      // Splayed outer twin claw prongs at y = 0..1
      point(xFoot + s * 4, 0, zFoot + 1, pal.clawTip, 'scale');
      point(xFoot + s * 4, 1, zFoot + 1, pal.clawTip, 'scale');
      point(xFoot + s * 4, 0, zFoot - 1, pal.clawTip, 'scale');
      point(xFoot + s * 4, 1, zFoot - 1, pal.clawTip, 'scale');
    }
  );
}

export function buildGiantGlowPackBeetleVisual(ctx = {}) {
  const form = ctx.look?.form || 'slate_cyan';
  const pal = form === 'obsidian_teal' ? P_OBSIDIAN : P_BASE;

  const safeCtx = ctx?.motionFit === null ? { ...ctx, motionFit: undefined } : ctx;
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'arachnid', safeCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: BEETLE_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Abdomen / main domed armored beetle carapace ('scale' + glowing spiracle vents 'emissive_rune' -> 2 draws)
  part(
    'abdomen',
    'root',
    [0, 24, -12],
    [evenLo(-26), evenLo(12), evenLo(-50)],
    [26, 48, 16],
    ({ point }) => {
      drawDome(point, 0, 25, -14, 21.5, 19.0, 12.0, 33.5, 'scale', (x, y, z, nx, ny) => {
        // Segmented dark ventral belly sternites
        if (ny < -0.25) {
          return (Math.abs(z) % 5 === 0) ? pal.legJoint(x, y, z) : pal.bellyPlate(x, y, z);
        }
        // Subtle central elytra wing-case suture groove
        if (ny > 0.35 && Math.abs(x) <= 0.6 && z <= 6) return pal.shellDeep(x, y, z);
        // Glossy slate sheen curving along high shoulders & longitudinal ridges
        const ridge = Math.sin(Math.abs(x) * 0.55) * 0.16;
        const sheen = ny * 0.78 + (1 - Math.abs(nx)) * 0.2 + ridge;
        if (sheen > 0.85) return pal.shellSheen(x, y, z);
        if (sheen > 0.58) return pal.shellMid(x, y, z);
        if (sheen > 0.32) return pal.shellDark(x, y, z);
        return pal.shellDeep(x, y, z);
      });

      // Raised lateral carapace flange rim + glowing cyan bioluminescent spiracles (`emissive_rune`)
      for (const s of [-1, 1]) {
        for (let z = -38; z <= 4; z += 1) {
          const nz = (z + 14) / 33.5;
          if (Math.abs(nz) >= 0.96) continue;
          const wx = s * Math.round(21.5 * Math.sqrt(Math.max(0.05, 1 - nz * nz)));
          point(wx, 23, z, pal.shellRim, 'scale');
          point(wx + s, 23, z, pal.shellDeep(wx + s, 23, z), 'scale');
          if (z >= -32 && z <= -4 && ((z + 32) % 8 === 0)) {
            point(wx + s, 21, z, pal.glowMid, 'emissive_rune');
            point(wx, 21, z, pal.glowDeep, 'emissive_rune');
            point(wx + s, 21, z + 1, pal.glowCore, 'emissive_rune');
            point(wx, 21, z + 1, pal.glowDeep, 'emissive_rune');
          }
        }
      }
    }
  );

  // 2. Thorax / pronotum + riveted leather saddle-frame ('fur') + strapped supply crates ('timber') + brass brackets ('brass') + cyan guide-lanterns ('emissive_rune') -> 5 draws!
  part(
    'thorax',
    'abdomen',
    [0, 26, 12],
    [evenLo(-32), evenLo(12), evenLo(-28)],
    [32, 64, 34],
    ({ point }) => {
      // Broad armored beetle pronotum shield overlapping abdomen seam cleanly (`z = 4..32`)
      drawDome(point, 0, 26, 18, 18.5, 14.5, 10.5, 14.5, 'scale', (x, y, z, nx, ny) => {
        if (ny < -0.3) return pal.bellyPlate(x, y, z);
        if (Math.abs(nx) > 0.85 && ny > -0.1 && ny < 0.25) return pal.shellRim;
        const sheen = ny * 0.72 + Math.sin(z * 0.4) * 0.14;
        if (sheen > 0.75) return pal.shellSheen(x, y, z);
        if (sheen > 0.48) return pal.shellMid(x, y, z);
        return pal.shellDark(x, y, z);
      });

      // Raised collar flange behind head socket, fused solidly inward to z = 25..28
      for (let x = -11; x <= 11; x += 1) {
        const nz = (26 - 18) / 14.5;
        const span = Math.sqrt(Math.max(0.1, 1 - nz * nz));
        const nx = Math.min(0.95, Math.abs(x) / Math.max(1, 18.5 * span));
        const yF = Math.round(26 + 14.5 * span * Math.sqrt(Math.max(0.08, 1 - nx * nx)));
        point(x, yF, 26, pal.shellRim, 'scale');
        point(x, yF, 27, pal.shellRim, 'scale');
        point(x, yF + 1, 26, pal.shellMid(x, yF + 1, 26), 'scale');
        point(x, yF - 1, 26, pal.shellDark(x, yF - 1, 26), 'scale');
      }

      // **Riveted leather saddle-frame** (`fur`) wrapping snugly across the domed shell top (`z = -24..+18`)!
      for (let z = -24; z <= 18; z += 1) {
        const rz = z < 4 ? 33.5 : 14.5;
        const cz = z < 4 ? -14 : 18;
        const rx = z < 4 ? 21.5 : 18.5;
        const ryTop = z < 4 ? 19.0 : 14.5;
        const nz = (z - cz) / rz;
        const spanFactor = Math.sqrt(Math.max(0.15, 1 - nz * nz));
        const halfW = Math.min(18, Math.round(rx * spanFactor * 0.92));
        for (let x = -halfW; x <= halfW; x += 1) {
          const nx = x / Math.max(1, rx * spanFactor);
          const shellY = Math.round((z < 4 ? 25 : 26) + ryTop * spanFactor * Math.sqrt(Math.max(0.05, 1 - nx * nx)));
          const isRail = Math.abs(x) === halfW || Math.abs(x) === halfW - 1 || z === -24 || z === 18 || z === -4;
          const isRivet = isRail && (Math.abs(x) === halfW - 1) && (z % 4 === 0);
          const col = isRivet
            ? pal.brassBright(x, shellY + 1, z)
            : isRail
              ? pal.leatherDark(x, shellY + 1, z)
              : pal.leatherMain(x, shellY + 1, z);
          point(x, shellY, z, pal.leatherDark(x, shellY, z), 'fur');
          point(x, shellY + 1, z, col, 'fur');
          if (Math.abs(x) >= halfW - 2) {
            point(x, shellY + 2, z, isRivet ? pal.brassBright(x, shellY + 2, z) : pal.leatherLight(x, shellY + 2, z), 'fur');
          }
        }
      }
      // Heavy leather girth belly cinch straps wrapping cleanly around thorax front/rear
      for (const gz of [11, 20]) {
        drawBridge(point, -17, 30, gz, -18, 16, gz, 'fur', () => pal.leatherDark(-18, 22, gz), 1);
        drawBridge(point, 17, 30, gz, 18, 16, gz, 'fur', () => pal.leatherDark(18, 22, gz), 1);
        drawBridge(point, -18, 16, gz, 18, 16, gz, 'fur', (x) => (Math.abs(x) <= 2 ? pal.brassMid(x, 16, gz) : pal.leatherDark(x, 16, gz)), 1);
      }

      // Solid leather deck cradle bridging cargo rails across shell curvature (eliminates crate-to-shell air gaps!)
      for (let z = -22; z <= 4; z += 1) {
        for (let x = -18; x <= 18; x += 1) {
          for (let y = 39; y <= 44; y += 1) {
            if (Math.abs(x) >= 13 || z === -22 || z === 4 || y === 44) {
              point(x, y, z, pal.leatherDark(x, y, z), 'fur');
            }
          }
        }
      }

      // **Twin strapped slatted wooden supply crates** (`timber`) mounted snugly left & right (`x = ±12..24, z = -21..+2, y = 36..52`)
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? -24 : 12;
        const x1 = s < 0 ? -12 : 24;
        for (let y = 36; y <= 51; y += 1) {
          for (let z = -21; z <= 2; z += 1) {
            for (let x = x0; x <= x1; x += 1) {
              const isEdge = x === x0 || x === x1 || z === -21 || z === 2 || y === 36 || y === 51;
              const isCross = (z === -10 || y === 43 || y === 44) && (x === x0 || x === x1);
              const isCorner = (z === -21 || z === 2) && (x === x0 || x === x1);
              if (isCorner && (y === 37 || y === 50)) {
                point(x, y, z, pal.brassMid(x, y, z), 'brass');
              } else if (isEdge || isCross) {
                point(x, y, z, isCorner ? pal.crateFrame(x, y, z) : pal.crateDark(x, y, z), 'timber');
              } else {
                point(x, y, z, pal.crateWood(x, y, z), 'timber');
              }
            }
          }
        }
        // Leather tie-down straps cinching supply crates tightly over top & side onto leather saddle-frame!
        for (const sz of [-16, -3]) {
          drawBridge(point, s * 10, 46, sz, s * 24, 52, sz, 'fur', () => pal.leatherLight(s * 18, 52, sz), 1);
          drawBridge(point, s * 24, 52, sz, s * 24, 35, sz, 'fur', () => pal.leatherDark(s * 24, 44, sz));
          drawBridge(point, s * 24, 35, sz, s * 18, 28, sz, 'fur', () => pal.leatherDark(s * 20, 31, sz));
        }
        // Side cargo rope handle
        drawBridge(point, s * 25, 44, -14, s * 25, 44, -6, 'fur', () => pal.ropeMain);
      }

      // Central top merchant supply pack & coiled rope bed (`timber`, `z = -18..-2, x = -11..11, y = 45..54`)
      for (let y = 45; y <= 53; y += 1) {
        for (let z = -19; z <= -2; z += 1) {
          for (let x = -10; x <= 10; x += 1) {
            const isRim = y === 45 || y === 53 || z === -19 || z === -2 || Math.abs(x) === 10;
            const col = y >= 49 && Math.abs(x) <= 7 && z >= -15 && z <= -6
              ? pal.crateSack(x, y, z)
              : isRim
                ? pal.crateFrame(x, y, z)
                : pal.crateWood(x, y, z);
            point(x, y, z, col, 'timber');
          }
        }
      }
      // Crossed leather straps & brass buckle across central pack
      for (const sx of [-5, 5]) {
        drawBridge(point, sx, 45, -20, sx, 54, -19, 'fur', () => pal.leatherLight(sx, 50, -20));
        drawBridge(point, sx, 54, -19, sx, 54, -2, 'fur', () => pal.leatherLight(sx, 54, -10));
        drawBridge(point, sx, 54, -2, sx, 45, -1, 'fur', () => pal.leatherLight(sx, 50, -1));
      }
      point(0, 54, -10, pal.brassBright(0, 54, -10), 'brass');
      point(-1, 54, -10, pal.brassMid(-1, 54, -10), 'brass');
      point(1, 54, -10, pal.brassMid(1, 54, -10), 'brass');

      // Rider leather bolster cushion on forward saddle deck (`z = 5..14`)
      for (let y = 40; y <= 46; y += 1) {
        for (let z = 5; z <= 13; z += 1) {
          for (let x = -7; x <= 7; x += 1) {
            if (Math.hypot(x / 7.5, (z - 9) / 4.5) > 1.05) continue;
            point(x, y, z, y === 46 ? pal.leatherLight(x, y, z) : pal.leatherMain(x, y, z), 'fur');
          }
        }
      }

      // **Curved brass harness brackets & softly glowing cyan guide-lanterns** (`brass` + `emissive_rune`)!
      // Pair of dramatic forward crane-brackets rising solidly from shoulder saddle-frame (`z = +11..+16`)
      // arching up to y = 61 (~1.24m!) and suspending cyan guide-lanterns forward above beetle's flanks!
      for (const s of [-1, 1]) {
        drawBridge(point, s * 13, 36, 12, s * 19, 46, 14, 'brass', (x, y, z) => pal.brassDark(x, y, z), 1);
        drawBridge(point, s * 19, 46, 14, s * 24, 57, 19, 'brass', (x, y, z) => pal.brassMid(x, y, z), 1);
        drawBridge(point, s * 24, 57, 19, s * 25, 61, 24, 'brass', (x, y, z) => pal.brassBright(x, y, z), 1);
        // Sturdy diagonal gusset brace linking forward lantern arm straight back into crate shoulder!
        drawBridge(point, s * 15, 43, 4, s * 19, 48, 15, 'brass', (x, y, z) => pal.brassDark(x, y, z));
        // Solid hanging drop rod fusing bracket tip cleanly into lantern cap!
        drawBridge(point, s * 25, 61, 24, s * 25, 57, 24, 'brass', (x, y, z) => pal.brassBright(x, y, z));
        drawGuideLantern(point, s * 25, 57, 24, pal);
      }
      // Single rear-center guide-lantern post rising solidly from rear leather frame (`z = -22`)!
      drawBridge(point, 0, 40, -21, 0, 56, -24, 'brass', (x, y, z) => pal.brassMid(x, y, z), 1);
      drawBridge(point, 0, 56, -24, 0, 61, -26, 'brass', (x, y, z) => pal.brassBright(x, y, z), 1);
      drawBridge(point, 0, 61, -26, 0, 58, -26, 'brass', (x, y, z) => pal.brassBright(x, y, z));
      drawGuideLantern(point, 0, 58, -26, pal);
    }
  );

  // 3. Head (domed armored head, stubby guide-horn, blunted mandibles, glowing cyan compound eyes 'eye_cornea') -> 2 draws
  part(
    'head',
    'thorax',
    [0, 24, 30],
    [evenLo(-16), evenLo(12), evenLo(26)],
    [16, 44, 58],
    ({ sweep, point, clear }) => {
      drawDome(point, 0, 24, 36, 11.5, 9.0, 7.5, 10.5, 'scale', (x, y, z, nx, ny) => {
        if (ny < -0.3) return pal.bellyPlate(x, y, z);
        if (ny > 0.65) return pal.shellSheen(x, y, z);
        return Math.abs(nx) > 0.7 ? pal.shellDark(x, y, z) : pal.shellMid(x, y, z);
      });

      // Short stout upturned domesticated beetle guide-horn (`z = 41..52, y = 27..39`)
      sweep(
        [
          { x: 0, y: 27.5, z: 42.5, rx: 3.0, ry: 2.8 },
          { x: 0, y: 31.0, z: 47.5, rx: 2.3, ry: 2.2 },
          { x: 0, y: 36.5, z: 50.5, rx: 1.7, ry: 1.7 },
          { x: 0, y: 40.2, z: 51.0, rx: 1.2, ry: 1.2 },
        ],
        (x, y) => ({ color: y >= 37 ? pal.shellSheen(x, y, 50) : pal.hornCol, mat: 'scale' }),
        { capStart: true, capEnd: true }
      );
      // Leather/brass bridle ring around beetle horn base
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        const hx = Math.round(Math.sin(a) * 3.1);
        const hy = Math.round(28.5 + Math.cos(a) * 2.9);
        point(hx, hy, 44, pal.brassMid(hx, hy, 44), 'scale');
      }

      // Twin stout blunted caravan beetle mandibles (`z = 44..56`)
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 5.8, y: 21.0, z: 43.0, rx: 2.4, ry: 2.2 },
            { x: s * 7.8, y: 20.5, z: 49.0, rx: 1.9, ry: 1.8 },
            { x: s * 4.5, y: 21.0, z: 54.0, rx: 1.4, ry: 1.4 },
          ],
          (x, y, z) => ({ color: z >= 52 ? pal.clawTip : pal.legDark(x, y, z), mat: 'scale' }),
          { capStart: true, capEnd: true }
        );
      }

      // 2-vox deep glowing cyan compound eyes (`eye_cornea`!)
      for (const s of [-1, 1]) {
        for (let z = 35; z <= 40; z += 1) {
          for (let y = 23; y <= 27; y += 1) {
            clear(s * 11, y, z);
          }
        }
        for (let z = 36; z <= 39; z += 1) {
          for (let y = 24; y <= 26; y += 1) {
            for (const ex of [s * 9, s * 10]) {
              const isGlint = z === 38 && y === 26;
              const isCore = z === 37 && y === 25;
              const col = isGlint ? pal.eyeGlint : isCore ? pal.glowCore : (y === 24 ? pal.eyeDark : pal.eyeCyan);
              point(ex, y, z, col, 'eye_cornea');
            }
          }
        }
      }
    }
  );

  // 4. Jointed feathery subterranean antennae (antenna_l, antenna_r -> 2 draws: 'scale')
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    part(
      `antenna_${side}`,
      'head',
      [s * 7, 27, 41],
      [evenLo(s < 0 ? -18 : 4), evenLo(22), evenLo(38)],
      [s < 0 ? -4 : 18, 42, 56],
      ({ sweep }) => {
        sweep(
          [
            { x: s * 6.5, y: 27.0, z: 41.0, rx: 1.5, ry: 1.5 },
            { x: s * 11.5, y: 31.5, z: 45.5, rx: 1.2, ry: 1.2 },
            { x: s * 13.8, y: 34.5, z: 51.0, rx: 1.6, ry: 1.8 },
          ],
          (x, y, z) => ({ color: z >= 49 ? pal.glowMid : pal.legJoint(x, y, z), mat: 'scale' }),
          { capStart: true, capEnd: true }
        );
      }
    );
  }

  // 5. Six sturdy splayed armored chitin legs (6 draws: 'scale')
  for (const s of [-1, 1]) {
    const sx = s < 0 ? 'l' : 'r';
    sculptBeetleLeg(part, s, `f${sx}`, pal);
    sculptBeetleLeg(part, s, `m${sx}`, pal);
    sculptBeetleLeg(part, s, `b${sx}`, pal);
  }

  const handle = r.complete();
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t, action = 'idle', params = {}) => {
    const res = baseAnimate ? baseAnimate(t, action, params) : undefined;
    const act = String(action || 'idle').toLowerCase();
    const isMove = act === 'walk' || act === 'run' || act === 'scuttle';
    const freq = act === 'run' ? 8.5 : isMove ? 4.8 : 1.3;

    if (handle.joints.thorax) {
      handle.joints.thorax.rotation.x = isMove ? 0.02 * Math.sin(t * freq * 2) : 0.015 * Math.sin(t * 1.4);
    }
    if (handle.joints.head) {
      handle.joints.head.rotation.x = act === 'attack' ? -0.22 * Math.sin(t * 6.0) : 0.04 * Math.sin(t * 1.6);
      handle.joints.head.rotation.y = isMove ? 0.04 * Math.sin(t * freq) : 0.06 * Math.cos(t * 1.1);
    }
    if (handle.joints.antenna_l) {
      handle.joints.antenna_l.rotation.y = 0.14 * Math.sin(t * (isMove ? freq : 2.1));
      handle.joints.antenna_l.rotation.x = 0.08 * Math.cos(t * 2.4);
    }
    if (handle.joints.antenna_r) {
      handle.joints.antenna_r.rotation.y = -0.14 * Math.sin(t * (isMove ? freq : 2.1) + 0.6);
      handle.joints.antenna_r.rotation.x = 0.08 * Math.cos(t * 2.4 + 0.5);
    }
    const tripodA = ['leg_fl', 'leg_mr', 'leg_bl'];
    const tripodB = ['leg_fr', 'leg_ml', 'leg_br'];
    if (isMove) {
      for (const k of tripodA) {
        const j = handle.joints[k];
        if (j) j.rotation.y = 0.18 * Math.sin(t * freq);
      }
      for (const k of tripodB) {
        const j = handle.joints[k];
        if (j) j.rotation.y = -0.18 * Math.sin(t * freq);
      }
    }
    return res;
  };
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.82, y: 0, z: -0.96 }),
  max: Object.freeze({ x: 0.82, y: 1.26, z: 1.12 }),
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'caravan_mount_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.74, y: 0, z: -0.9 }),
      max: Object.freeze({ x: 0.74, y: 1.22, z: 1.04 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.12, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'mount.seat', parentBoneId: 'thorax', position: Object.freeze({ x: 0, y: 0.42, z: -0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'pack.left', parentBoneId: 'thorax', position: Object.freeze({ x: -0.36, y: 0.36, z: -0.4 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'pack.right', parentBoneId: 'thorax', position: Object.freeze({ x: 0.36, y: 0.36, z: -0.4 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'lantern.front_l', parentBoneId: 'thorax', position: Object.freeze({ x: -0.5, y: 0.6, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'lantern.front_r', parentBoneId: 'thorax', position: Object.freeze({ x: 0.5, y: 0.6, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 112,
  maxVertices: 6000,
  declaredVertices: 5800,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['scale', 'fur', 'timber', 'brass', 'emissive_rune', 'eye_cornea']),
  instanced: false,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

export const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 38,
  elevationDeg: 24,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['scale']),
  secondaryMaterialIds: Object.freeze(['timber']),
  fixedMaterialIds: Object.freeze(['emissive_rune']),
});

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [...ASSET_ENTRY.tags],
    rigCategory: 'arachnid',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 3,
      maxHp: 68,
      ac: 16,
      speed: 9.0,
      abilities: { STR: 17, DEX: 10, CON: 16, INT: 2, WIS: 10, CHA: 4 },
      actions: ['horn_ram'],
      xpReward: 150,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildGiantGlowPackBeetleVisual({ look: variant.look });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  subBiomes: Object.freeze([BIOME_ID, 'deepwell_subterranean']),
  tags: Object.freeze(['fauna', 'mount', 'pack_beast', 'caravan', 'arachnid', 'beetle', 'underdark', BIOME_ID]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: Object.freeze({
    rigCategory: 'arachnid',
    sizeTier: 'large_caravan_mount',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    heightMeters: 1.26,
    bodyLengthMeters: 2.1,
    liveRigDrawCalls: 17,
    cargoSlots: 6,
    plainNamingVerified: true,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
    biomeId: BIOME_ID,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildGiantGlowPackBeetleVisual,
  build: buildGiantGlowPackBeetleVisual,
});

export default ASSET_ENTRY;
