/**
 * @file src/content/packs/fauna/regional_mounts_and_packbeasts/mnt_alp_frosthorn_pack_yak.js
 * Alpine Frosthorn Pack Yak (`mnt_alp_frosthorn_pack_yak`).
 * Biome targets: `alpine_frost_ridge` / `highland_windswept_larch`.
 * Target silhouette: ~2.20m long x ~1.65m tall thick-skirted shaggy mountain cargo yak
 * with sweeping dark curved horns, lashed wooden cargo panniers & wool blanket rolls,
 * brass forehead medallion, and pale frosty muzzle.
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
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  createAnatomicalSculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'mnt_alp_frosthorn_pack_yak';
export const BIOME_ID = 'alpine_frost_ridge';
export const VOXEL_SIZE_METERS = 0.020;

const ASSET_NAME_ZH = '霜角高山驮牦牛';
const ASSET_NAME_EN = 'Frosthorn Alpine Pack Yak';
const ASSET_LORE_ZH =
  '耐寒的高山长毛驮牦牛，覆垂厚密深褐长毛裙裾与覆霜吻部，头生弯弧黑角并悬黄铜额饰，背负捆扎木质货筐与羊毛毯卷。';

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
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
      lashHex: '#1d191a',
      eyelidHex: '#3f3530',
    },
    mouth: {
      bone: 'head',
      lipHex: '#7d8a96',
      backingHex: '#252126',
    },
    overlays: {
      eyeGlow01: 0.06,
      eyeGlowHex: '#9ac6e8',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.16, 0.02, 0.12]),
      max: Object.freeze([-0.12, 0.06, 0.16]),
    }),
    center: Object.freeze([-0.14, 0.04, 0.14]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#3a2d24',
    eyelidHex: '#2f2724',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.02, 0.12]),
      max: Object.freeze([0.16, 0.06, 0.16]),
    }),
    center: Object.freeze([0.14, 0.04, 0.14]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#3a2d24',
    eyelidHex: '#2f2724',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.55, 0.62, 0.7]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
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
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'graze',
  strideHz: 1.22,
  sway: 0.042,
  lateral: 0.018,
  counter: 0.036,
  tailLag: 0.82,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.12,
  windup: 0.48,
  strike: 0.22,
  recovery: 0.56,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([0, Number((-15 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, Number((-15 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, Number((-15 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, Number((-15 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-6 * VOXEL_SIZE_METERS).toFixed(5)), Number((18 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'spine',
      at: Object.freeze([0, Number((22 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, Number((22 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const YAK_LIMITS = Object.freeze({
  hips: jointLimits('hips', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  spine: jointLimits('spine', false, { rx: [-0.12, 0.12], ry: [-0.16, 0.16], rz: [-0.12, 0.12], bend: 0.24 }),
  chest: jointLimits('chest', false, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.26 }),
  neck: jointLimits('neck', false, { rx: [-0.34, 0.48], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.62 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.48], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.66 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.42], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.62 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.44], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.64 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'alpine_yak_espresso_crimson_pack',
    look: Object.freeze({ rank: 'pack_beast', form: 'espresso_frost', biome: BIOME_ID }),
    summaryZh: '深褐霜角驮牦牛：厚垂长毛裙裾、覆霜吻部、松木货筐与绯红赭黄羊毛毯卷',
  }),
  Object.freeze({
    id: 'alpine_yak_snowcap_indigo_pack',
    look: Object.freeze({ rank: 'ridge_lead', form: 'slate_snow', biome: BIOME_ID }),
    summaryZh: '苍灰雪冠领队牦牛：霜白肩鬃、弯弧墨角与靛青素白羊毛毯卷',
  }),
]);

const P_BASE = Object.freeze({
  woolDeep: paint('fur', 0x201916),
  woolDark: paint('fur', 0x352822),
  woolMid: paint('fur', 0x4c3a2e),
  woolWarm: paint('fur', 0x69503d),
  frostTip: paint('fur', 0xcad6e0),
  frostSoft: paint('fur', 0x8f9aa3),
  muzzleFrost: paint('fur', 0xd6e1ea),
  muzzleSlate: paint('fur', 0x8c98a3),
  nostril: 0x181518,
  hornBase: 0xbcb096,
  hornMid: 0x3a373a,
  hornDark: 0x1e1c20,
  hornTip: 0x2e2d33,
  hoofWall: 0x211d1d,
  hoofRim: 0x47413d,
  eyeDark: 0x18120e,
  eyeIris: 0x5c422c,
  eyeGlint: 0xd9ecff,
  woodMain: paint('timber', 0x916036, { variance: 0.04 }),
  woodDark: paint('timber', 0x5a381d, { variance: 0.04 }),
  woodFrame: paint('timber', 0x412614, { variance: 0.03 }),
  sackTan: paint('timber', 0xc9b082, { variance: 0.04 }),
  blanketRed: paint('silk', 0x9c282a, { variance: 0.04 }),
  blanketRedDark: paint('silk', 0x661719, { variance: 0.03 }),
  blanketOchre: paint('silk', 0xd49533, { variance: 0.04 }),
  blanketCream: paint('silk', 0xded4be, { variance: 0.03 }),
  blanketIndigo: paint('silk', 0x274c6b, { variance: 0.04 }),
  ropeMain: 0xb89c6c,
  leatherStrap: 0x472816,
  brassBright: paint('metal', 0xe5b84b, { variance: 0.03 }),
  brassMid: paint('metal', 0xb88928, { variance: 0.03 }),
  brassDark: paint('metal', 0x735216, { variance: 0.03 }),
});

const P_SLATE = Object.freeze({
  ...P_BASE,
  woolDeep: paint('fur', 0x282d33),
  woolDark: paint('fur', 0x3d444d),
  woolMid: paint('fur', 0x59616b),
  woolWarm: paint('fur', 0x879099),
  blanketRed: paint('silk', 0x234c6e, { variance: 0.04 }),
  blanketRedDark: paint('silk', 0x162f45, { variance: 0.03 }),
  blanketOchre: paint('silk', 0xc2d1de, { variance: 0.04 }),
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

function buildYakProfile() {
  return anatomicalProfile([
    { z: -32, cy: 43.0, rx: 5.5, ryTop: 6.5, ryBot: 7.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -26, cy: 44.0, rx: 12.2, ryTop: 12.8, ryBot: 13.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 44.5, rx: 14.0, ryTop: 14.2, ryBot: 16.0, station: ANATOMY_STATIONS.barrel_torso },
    { z: -2, cy: 45.0, rx: 14.8, ryTop: 15.0, ryBot: 17.5, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 11, cy: 46.5, rx: 15.2, ryTop: 21.0, ryBot: 19.0, station: ANATOMY_STATIONS.withers_crest },
    { z: 21, cy: 46.5, rx: 14.6, ryTop: 22.8, ryBot: 19.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 29, cy: 45.5, rx: 12.6, ryTop: 16.0, ryBot: 16.4, station: ANATOMY_STATIONS.chest_keel },
    { z: 35, cy: 43.5, rx: 8.8, ryTop: 10.6, ryBot: 11.2, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function makeYakShader(pal) {
  return (x, y, z, v) => {
    const wave = Math.sin(z * 0.7 + x * 0.45);
    if (v > 0.62 && wave > -0.15) return { color: pal.frostSoft(x, y, z), mat: 'fur' };
    if (v > 0.78) return { color: pal.frostTip(x, y, z), mat: 'fur' };
    if (v < -0.42) return { color: pal.woolDeep(x, y, z), mat: 'fur' };
    if (v < 0.08) return { color: wave > 0.3 ? pal.woolWarm(x, y, z) : pal.woolDark(x, y, z), mat: 'fur' };
    return { color: pal.woolMid(x, y, z), mat: 'fur' };
  };
}

function paintShaggySkirt(point, z0, z1, profile, pal) {
  // Dense layered shaggy yak fleece locks draping smoothly along lower flanks (y = 14..38)
  for (let z = z0; z <= z1; z += 1) {
    const sec = profile(Math.max(-30, Math.min(33, z)));
    const baseEdgeY = Math.round(sec.cy - sec.ryBot + 7);
    for (const s of [-1, 1]) {
      const irreg = 2.6 * Math.sin(z * 0.72 + s * 0.8) + 1.8 * Math.cos(z * 1.65) + 1.1 * Math.sin(z * 2.9);
      const dropY = Math.max(15, Math.round(19 + irreg));
      const outerX = s * Math.round(sec.rx + 0.6);
      // Solid inner fleece curtain eliminates picket-fence see-through gaps!
      for (let y = Math.min(dropY + 4, 24); y <= baseEdgeY + 6; y += 1) {
        point(outerX - s, y, z, pal.woolDeep(outerX - s, y, z), 'fur');
        point(outerX, y, z, pal.woolDark(outerX, y, z), 'fur');
      }
      for (let y = dropY; y <= baseEdgeY + 6; y += 1) {
        const lock = Math.sin(z * 0.95 + Math.cos(y * 0.14) * 1.2);
        const bulge = y <= dropY + 3 ? 0 : (lock > 0.25 ? 1 : 0);
        const col = y <= dropY + 2
          ? pal.woolDeep(outerX, y, z)
          : (lock > 0.5 && y >= dropY + 6)
            ? pal.woolWarm(outerX, y, z)
            : (lock < -0.4 ? pal.woolDeep(outerX, y, z) : pal.woolDark(outerX, y, z));
        point(outerX + s * bulge, y, z, col, 'fur');
      }
    }
  }
}

function drawClovenYakHoof(point, cx, cz, pal) {
  // Sturdy broad cloven alpine hooves grounded solidly across y = 0..1
  for (let y = 0; y <= 4; y += 1) {
    const t = y / 4;
    const rx = 3.6 - 0.6 * t;
    const rzF = 4.2 - 0.8 * t;
    const rzB = 3.0 - 0.3 * t;
    for (let z = Math.floor(cz - rzB); z <= Math.ceil(cz + rzF); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rzF : rzB;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const dx = x - cx;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.04) continue;
        // Front cloven cleft notch
        if (dz > rzF * 0.45 && Math.abs(dx) < 0.75 && y <= 2) continue;
        point(x, y, z, y === 4 ? pal.hoofRim : pal.hoofWall, 'fur');
      }
    }
  }
}

function sculptYakLeg(part, s, side, front, pal, profile) {
  const tag = (front ? 'F' : 'B') + side;
  const zBase = front ? 19 : -20;
  const xHip = s * 9;
  const bodyCy = profile(zBase).cy;
  const hip = [xHip, Math.round(bodyCy - 8), zBase];
  const knee = front ? [xHip, 15, zBase] : [xHip, 15, zBase - 2];
  const xLo = evenLo(s < 0 ? -16 : 2);
  const xHi = s < 0 ? -2 : 16;

  part(
    `leg_${tag}_upper`,
    front ? 'chest' : 'hips',
    hip,
    [xLo, evenLo(10), evenLo(zBase - 9)],
    [xHi, 42, zBase + 9],
    ({ limb }) => {
      limb(
        [
          { x: hip[0], y: hip[1] + 2, z: hip[2], rxLat: 5.2, rxMed: 4.4, rFront: 5.4, rBack: 5.6 },
          { x: knee[0], y: knee[1] - 1, z: knee[2], rxLat: 3.6, rxMed: 3.2, rFront: 3.7, rBack: 3.8 },
        ],
        (x, y, z) => ({
          color: y < 24 ? pal.woolDeep(x, y, z) : pal.woolDark(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    }
  );

  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    knee,
    [xLo, 0, evenLo(zBase - 9)],
    [xHi, 20, zBase + 9],
    ({ limb, point }) => {
      limb(
        [
          { x: knee[0], y: knee[1] + 2, z: knee[2], rxLat: 3.4, rxMed: 3.0, rFront: 3.5, rBack: 3.5 },
          { x: xHip, y: 4, z: zBase, rxLat: 2.9, rxMed: 2.6, rFront: 3.0, rBack: 3.1 },
        ],
        (x, y, z) => ({
          color: y <= 7 ? pal.woolDeep(x, y, z) : pal.woolDark(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      drawClovenYakHoof(point, xHip, zBase, pal);
    }
  );
}

function drawWoolRoll(point, zStart, zEnd, cx, cy, r, mainColor, accentColor, pal) {
  for (let z = zStart; z <= zEnd; z += 1) {
    const isBand = z === zStart + 2 || z === zEnd - 2 || z === Math.round((zStart + zEnd) * 0.5);
    const isRope = z === zStart + 4 || z === zEnd - 4;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.15) continue;
        // Subtle spiral wool end-cap detail at roll ends
        if ((z === zStart || z === zEnd) && d < r * 0.55 && d > r * 0.25) {
          point(cx + dx, cy + dy, z, pal.blanketRedDark(cx + dx, cy + dy, z), 'fabric');
          continue;
        }
        const col = isRope ? pal.ropeMain : isBand ? accentColor(cx + dx, cy + dy, z) : mainColor(cx + dx, cy + dy, z);
        point(cx + dx, cy + dy, z, col, 'fabric');
      }
    }
  }
}

export function buildFrosthornPackYakVisual(ctx = {}) {
  const form = ctx.look?.form || 'espresso_frost';
  const pal = form === 'slate_snow' ? P_SLATE : P_BASE;
  const profile = buildYakProfile();
  const yakShade = makeYakShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: YAK_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Hips + shaggy rear skirt (1 draw: 'fur')
  part(
    'hips',
    'root',
    [0, 44, -18],
    [evenLo(-18), evenLo(12), evenLo(-34)],
    [18, 64, -8],
    ({ loft, plug, point }) => {
      plug(profile, -12, 1, 0.48, () => ({ color: pal.woolDark(0, 44, -12), mat: 'fur' }), 2);
      loft(profile, -31, -11, yakShade, { capStart: true, capEnd: false });
      paintShaggySkirt(point, -28, -11, profile, pal);
    }
  );

  // 2. Spine + shaggy skirt ('fur') + lashed wooden cargo panniers ('timber') + wool blanket rolls ('fabric') -> 3 draws
  part(
    'spine',
    'hips',
    [0, 45, -2],
    [evenLo(-28), evenLo(12), evenLo(-16)],
    [28, 84, 16],
    ({ loft, plug, point }) => {
      plug(profile, -12, -1, 0.48, () => ({ color: pal.woolDark(0, 44, -12), mat: 'fur' }), 2);
      plug(profile, 11, 1, 0.48, () => ({ color: pal.woolDark(0, 46, 11), mat: 'fur' }), 2);
      loft(profile, -13, 12, yakShade, { capStart: false, capEnd: false });
      paintShaggySkirt(point, -12, 10, profile, pal);

      // Thick saddle-pad woven under-blanket ('fabric') across upper back
      for (let z = -12; z <= 9; z += 1) {
        const sec = profile(z);
        for (let x = -15; x <= 15; x += 1) {
          const u = x / (sec.rx + 1.1);
          if (Math.abs(u) > 1.02) continue;
          const archY = Math.round(sec.cy + (sec.ryTop + 1.4) * Math.sqrt(Math.max(0.08, 1 - u * u * 0.72)));
          const isStripe = z === -11 || z === 8 || z === -2;
          point(x, archY, z, isStripe ? pal.blanketOchre(x, archY, z) : pal.blanketRed(x, archY, z), 'fabric');
          point(x, archY - 1, z, pal.blanketRedDark(x, archY - 1, z), 'fabric');
        }
      }

      // Twin wooden pack-saddle X-frames bridging top deck solidly down to side panniers ('timber')
      for (const fz of [-9, 5]) {
        for (let x = -12; x <= 12; x += 1) {
          const yTop = Math.round(64 - (x * x) * 0.04);
          point(x, yTop, fz, pal.woodFrame(x, yTop, fz), 'timber');
          point(x, yTop + 1, fz, pal.woodMain(x, yTop + 1, fz), 'timber');
        }
        for (const s of [-1, 1]) {
          drawBridge(point, s * 11, 61, fz, s * 16, 48, fz, 'timber', () => pal.woodFrame(s * 14, 54, fz), 1);
          drawBridge(point, s * 13, 56, fz, s * 16, 42, fz, 'timber', () => pal.woodDark(s * 15, 50, fz), 1);
        }
      }

      // **Lashed slatted wooden cargo panniers** (`timber`) on BOTH flanks (`x = ±15..24, z = -11..+7, y = 39..55`)!
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? -24 : 15;
        const x1 = s < 0 ? -15 : 24;
        // Solid inner bolster bridge straight into shaggy flank
        for (let y = 41; y <= 55; y += 1) {
          for (let z = -10; z <= 6; z += 1) {
            point(s * 14, y, z, pal.woodFrame(s * 14, y, z), 'timber');
          }
        }
        for (let y = 39; y <= 55; y += 1) {
          for (let z = -11; z <= 7; z += 1) {
            for (let x = x0; x <= x1; x += 1) {
              const isPost = (z === -11 || z === 7) && (x === x0 || x === x1);
              const isEdgeY = y === 39 || y === 40 || y === 55;
              const isWall = x === x0 || x === x1 || z === -11 || z === 7 || y === 39;
              if (!isWall) {
                // Packed tan grain/supply sack peeking above pannier rim!
                if (y >= 52 && y <= 54) {
                  point(x, y, z, pal.sackTan(x, y, z), 'timber');
                } else {
                  point(x, y, z, pal.woodDark(x, y, z), 'timber');
                }
                continue;
              }
              const isSlatGap = (y === 44 || y === 49) && !isPost && !isEdgeY;
              const col = isPost || isEdgeY
                ? pal.woodFrame(x, y, z)
                : isSlatGap
                  ? pal.woodDark(x, y, z)
                  : pal.woodMain(x, y, z);
              point(x, y, z, col, 'timber');
            }
          }
        }
        // Soft rounded cargo sack bulge crowning each pannier box
        for (let z = -9; z <= 5; z += 1) {
          const sx = s * 19;
          for (let dx = -3; dx <= 3; dx += 1) {
            const bulgeY = 56 + (Math.abs(dx) <= 1 && Math.abs(z + 2) <= 5 ? 2 : 1);
            for (let y = 55; y <= bulgeY; y += 1) {
              point(sx + dx, y, z, pal.sackTan(sx + dx, y, z), 'timber');
            }
          }
        }
        // Thick leather lashing straps securing panniers straight across frame & down under barrel
        for (const rz of [-8, 4]) {
          drawBridge(point, s * 12, 64, rz, s * 24, 56, rz, 'fur', () => pal.ropeMain);
          drawBridge(point, s * 24, 56, rz, s * 24, 39, rz, 'fur', () => pal.ropeMain);
          drawBridge(point, s * 24, 39, rz, s * 13, 35, rz, 'fur', () => pal.leatherStrap);
        }
      }

      // **Stacked rolled wool blanket rolls** (`fabric`) lashed snugly across top deck (`y -> 82` = 1.64m)!
      drawWoolRoll(point, -12, 8, -9, 69, 4.4, pal.blanketIndigo, pal.blanketCream, pal);
      drawWoolRoll(point, -12, 8, 9, 69, 4.4, pal.blanketOchre, pal.blanketRed, pal);
      drawWoolRoll(point, -11, 7, 0, 76.5, 4.8, pal.blanketRed, pal.blanketOchre, pal);
      // Rope loops tying wool rolls cleanly down onto wooden X-frame
      for (const rz of [-8, 4]) {
        drawBridge(point, -12, 64, rz, -5, 79, rz, 'fur', () => pal.ropeMain);
        drawBridge(point, -5, 79, rz, 5, 79, rz, 'fur', () => pal.ropeMain);
        drawBridge(point, 5, 79, rz, 12, 64, rz, 'fur', () => pal.ropeMain);
      }
      // Solid timber base bedding underneath upper rolls so zero air-gap exists
      for (let z = -10; z <= 6; z += 1) {
        for (let x = -11; x <= 11; x += 1) {
          point(x, 63, z, pal.woodDark(x, 63, z), 'timber');
          point(x, 64, z, pal.woodFrame(x, 64, z), 'timber');
        }
      }
    }
  );

  // 3. Chest (massive frosted yak shoulder hump + thick brisket wool skirt!) -> 1 draw: 'fur'
  part(
    'chest',
    'spine',
    [0, 46, 18],
    [evenLo(-18), evenLo(12), evenLo(6)],
    [18, 78, 38],
    ({ loft, plug, point }) => {
      plug(profile, 11, -1, 0.48, () => ({ color: pal.woolDark(0, 46, 11), mat: 'fur' }), 2);
      loft(profile, 9, 34, yakShade, { capStart: false, capEnd: true });
      paintShaggySkirt(point, 9, 31, profile, pal);

      // High shaggy frosted shoulder mane ridge (`y -> 74..76`)
      for (let z = 12; z <= 27; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        const extra = 3 + ((z % 3 === 0) ? 2 : 0);
        for (let x = -6; x <= 6; x += 1) {
          const yPeak = topY + extra - Math.round((x * x) / 14);
          for (let y = topY - 1; y <= yPeak; y += 1) {
            const frost = y >= yPeak - 1 || (Math.sin(z * 1.1 + x) > 0.4);
            point(x, y, z, frost ? pal.frostTip(x, y, z) : pal.woolMid(x, y, z), 'fur');
          }
        }
      }
      // Heavy shaggy brisket chest curtain hanging low between front legs (`z = 26..34, y = 18..36`)
      for (let z = 25; z <= 33; z += 1) {
        const w = 9 - Math.round((z - 25) * 0.4);
        for (let x = -w; x <= w; x += 1) {
          const drop = 19 + Math.round(2.5 * Math.sin(x * 1.2 + z * 0.8));
          for (let y = drop; y <= 34; y += 1) {
            point(x, y, z, y < 24 ? pal.woolDeep(x, y, z) : pal.woolDark(x, y, z), 'fur');
          }
        }
      }
      // Crimson woven breast-collar strap tying pack frame around chest
      for (const s of [-1, 1]) {
        drawBridge(point, s * 14, 48, 9, s * 12, 46, 32, 'fur', () => pal.blanketRed(s * 13, 47, 20));
      }
      drawBridge(point, -12, 46, 32, 12, 46, 32, 'fur', (x) => (Math.abs(x) <= 2 ? pal.brassBright(x, 46, 32) : pal.blanketRed(x, 46, 32)));
    }
  );

  // 4. Neck (short thick powerful alpine bull neck, 1 draw: 'fur')
  part(
    'neck',
    'chest',
    [0, 48, 30],
    [evenLo(-14), evenLo(30), evenLo(24)],
    [14, 68, 44],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 48.0, z: 27.0, rx: 10.6, ry: 11.4 },
          { x: 0, y: 48.5, z: 34.0, rx: 9.6, ry: 10.2 },
          { x: 0, y: 48.0, z: 40.5, rx: 8.8, ry: 9.4 },
        ],
        (x, y, z) => ({
          color: y >= 55 ? pal.frostSoft(x, y, z) : y <= 41 ? pal.woolDeep(x, y, z) : pal.woolDark(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 5. Head (broad shaggy forehead, frosty muzzle, sweeping dark curved horns, gleaming BRASS forehead medallion & nose ring!) -> 2 draws ('fur' + 'brass')
  part(
    'head',
    'neck',
    [0, 48, 40],
    [evenLo(-24), evenLo(28), evenLo(34)],
    [24, 78, 62],
    ({ sweep, point, clear }) => {
      sweep(
        [
          { x: 0, y: 49.0, z: 38.5, rx: 8.8, ry: 9.0 },
          { x: 0, y: 48.0, z: 45.0, rx: 8.2, ry: 8.2 },
          { x: 0, y: 45.5, z: 51.5, rx: 6.4, ry: 6.4 },
          { x: 0, y: 42.5, z: 57.0, rx: 5.4, ry: 5.2 },
        ],
        (x, y, z) => {
          if (z >= 54) {
            return { color: y >= 43 ? pal.muzzleFrost(x, y, z) : pal.muzzleSlate(x, y, z), mat: 'fur' };
          }
          if (y >= 54) return { color: pal.frostTip(x, y, z), mat: 'fur' };
          return { color: pal.woolDark(x, y, z), mat: 'fur' };
        },
        { capStart: true, capEnd: true }
      );
      // Frosty chin beard & nostrils
      for (let x = -3; x <= 3; x += 1) {
        const len = 4 + (Math.abs(x) <= 1 ? 2 : 0);
        for (let y = 38 - len; y <= 39; y += 1) {
          point(x, y, 54, y < 37 ? pal.frostTip(x, y, 54) : pal.muzzleSlate(x, y, 54), 'fur');
        }
      }
      for (const s of [-1, 1]) {
        point(s * 2, 43, 59, pal.nostril, 'fur');
        point(s * 3, 43, 58, pal.nostril, 'fur');
      }

      // Directional wind-swept brow bangs strictly ABOVE eyes (`y >= 54`) - zero checkerboard dots!
      for (let x = -7; x <= 7; x += 1) {
        const isFrostStreak = Math.abs(Math.sin(x * 1.12)) > 0.62 || Math.abs(x) <= 1;
        for (let z = 41; z <= 47; z += 1) {
          const topY = 57 + (Math.abs(x) <= 3 && z <= 45 ? 1 : 0);
          point(x, topY, z, isFrostStreak && z <= 45 ? pal.frostTip(x, topY, z) : pal.woolMid(x, topY, z), 'fur');
          point(x, topY - 1, z, pal.woolDark(x, topY - 1, z), 'fur');
        }
      }
      // Small sturdy wool-tufted ears below horn roots
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 7.8, y: 50.0, z: 40.5, rx: 2.0, ry: 2.0 },
            { x: s * 11.4, y: 49.0, z: 39.8, rx: 1.5, ry: 1.5 },
          ],
          (x, y, z) => ({ color: pal.woolDeep(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }

      // 2-vox deep lateral eyes clearly visible beneath bangs with pale-blue frosty catchlight
      for (const s of [-1, 1]) {
        for (let z = 45; z <= 48; z += 1) {
          clear(s * 8, 49, z);
          clear(s * 8, 50, z);
        }
        for (const ex of [s * 6, s * 7]) {
          point(ex, 49, 46, pal.eyeIris, 'eye_cornea');
          point(ex, 49, 47, pal.eyeDark, 'eye_cornea');
          point(ex, 50, 46, pal.eyeDark, 'eye_cornea');
          point(ex, 50, 47, pal.eyeGlint, 'eye_cornea');
        }
      }

      // **Sweeping dark curved horns** (`x -> ±21`, curling outward, forward, UP & IN with bone growth rings!)
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 6.5, y: 54.0, z: 42.5, rx: 2.9, ry: 2.9 },
            { x: s * 13.0, y: 55.5, z: 43.0, rx: 2.5, ry: 2.5 },
            { x: s * 18.8, y: 58.0, z: 46.0, rx: 2.1, ry: 2.1 },
            { x: s * 20.8, y: 64.0, z: 50.5, rx: 1.7, ry: 1.7 },
            { x: s * 18.6, y: 70.0, z: 54.0, rx: 1.3, ry: 1.3 },
            { x: s * 15.6, y: 73.8, z: 55.0, rx: 0.9, ry: 0.9 },
          ],
          (x, y, z) => {
            if (Math.abs(x) <= 10) return { color: pal.hornBase, mat: 'fur' };
            if (Math.abs(x) <= 13 && ((Math.round(x) & 1) === 0)) return { color: pal.hornMid, mat: 'fur' };
            return { color: y >= 68 ? pal.hornTip : pal.hornDark, mat: 'fur' };
          },
          { capStart: true, capEnd: true }
        );
      }

      // Crimson woven brow strap framing the **ornate circular brass forehead medallion** (`brass`!)
      drawBridge(point, -7, 52, 48, 7, 52, 48, 'fur', () => pal.blanketRed(0, 52, 48), 1);
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d > 3.1) continue;
          const col = d < 1.3
            ? pal.brassBright(dx, 51 + dy, 50)
            : d > 2.3
              ? pal.brassDark(dx, 51 + dy, 50)
              : pal.brassMid(dx, 51 + dy, 50);
          point(dx, 51 + dy, 51, col, 'brass');
          point(dx, 51 + dy, 50, col, 'brass');
          point(dx, 51 + dy, 49, pal.brassDark(dx, 51 + dy, 49), 'brass');
          point(dx, 51 + dy, 48, pal.brassDark(dx, 51 + dy, 48), 'brass');
        }
      }
      // Heavy **brass nose-ring** attached cleanly onto frosted nostrils (`z = 58..59`)
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        const rx = Math.round(Math.sin(a) * 2.1);
        const ry = Math.round(40.0 + Math.cos(a) * 2.1);
        const bc = Math.cos(a) < 0 ? pal.brassBright(rx, ry, 59) : pal.brassMid(rx, ry, 59);
        point(rx, ry, 59, bc, 'brass');
        point(rx, ry, 58, bc, 'brass');
      }
      // Braided cheek halter & lead rope connecting nose ring back cleanly
      for (const s of [-1, 1]) {
        drawBridge(point, s * 6, 52, 47, s * 5, 43, 56, 'fur', () => pal.ropeMain);
      }
      drawBridge(point, 0, 38, 59, 0, 33, 54, 'fur', () => pal.ropeMain);
    }
  );

  // 6. Bushy horselike yak tail (tail_0 -> tail_1, 2 draws: 'fur')
  part(
    'tail_0',
    'hips',
    [0, 44, -30],
    [evenLo(-7), evenLo(26), evenLo(-44)],
    [7, 50, -26],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 44.0, z: -29.0, rx: 3.4, ry: 3.4 },
          { x: 0, y: 40.0, z: -36.0, rx: 4.0, ry: 4.0 },
          { x: 0, y: 31.0, z: -41.0, rx: 4.6, ry: 4.8 },
        ],
        (x, y, z) => ({ color: y < 34 ? pal.woolDeep(x, y, z) : pal.woolDark(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  part(
    'tail_1',
    'tail_0',
    [0, 31, -41],
    [evenLo(-8), evenLo(14), evenLo(-48)],
    [8, 34, -36],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 31.0, z: -41.0, rx: 4.6, ry: 4.8 },
          { x: 0, y: 23.0, z: -43.5, rx: 5.0, ry: 5.2 },
          { x: 0, y: 17.0, z: -44.5, rx: 3.4, ry: 3.4 },
        ],
        (x, y, z) => ({ color: y <= 20 ? pal.frostSoft(x, y, z) : pal.woolDeep(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 7. Four sturdy cloven-hooved alpine legs (8 draws: 'fur')
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptYakLeg(part, s, side, true, pal, profile);
    sculptYakLeg(part, s, side, false, pal, profile);
  }

  const handle = r.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.5, y: 0, z: -0.98 }),
  max: Object.freeze({ x: 0.5, y: 1.66, z: 1.24 }),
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
      min: Object.freeze({ x: -0.46, y: 0, z: -0.88 }),
      max: Object.freeze({ x: 0.46, y: 1.6, z: 1.16 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'mount.seat', parentBoneId: 'spine', position: Object.freeze({ x: 0, y: 0.62, z: -0.02 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'pack.left', parentBoneId: 'spine', position: Object.freeze({ x: -0.42, y: 0.1, z: -0.02 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'pack.right', parentBoneId: 'spine', position: Object.freeze({ x: 0.42, y: 0.1, z: -0.02 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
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
  sharedMaterialKeys: Object.freeze(['fur', 'timber', 'fabric', 'brass', 'eye_cornea']),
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
  elevationDeg: 20,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['fur']),
  secondaryMaterialIds: Object.freeze(['timber']),
  fixedMaterialIds: Object.freeze(['brass']),
});

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [...ASSET_ENTRY.tags],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 3,
      maxHp: 74,
      ac: 13,
      speed: 9.5,
      abilities: { STR: 18, DEX: 9, CON: 17, INT: 2, WIS: 11, CHA: 6 },
      actions: ['head_butt'],
      xpReward: 140,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildFrosthornPackYakVisual({ look: variant.look });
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
  subBiomes: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
  tags: Object.freeze(['fauna', 'mount', 'pack_beast', 'caravan', 'quadruped', 'alpine', 'yak', 'alpine_frost_ridge', 'highland_windswept_larch']),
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
    rigCategory: 'quadruped',
    sizeTier: 'large_caravan_mount',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    heightMeters: 1.66,
    bodyLengthMeters: 2.2,
    liveRigDrawCalls: 18,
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
  buildVisual: buildFrosthornPackYakVisual,
  build: buildFrosthornPackYakVisual,
});

export default ASSET_ENTRY;
