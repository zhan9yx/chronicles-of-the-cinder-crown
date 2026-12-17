/**
 * @file src/content/packs/fauna/b6_p2_reed_mallard_duck.js
 * S5_PHASE2 | Wave P2F09 | Seat neon04
 *
 * Asset: `c2_fauna_reed_mallard_duck`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 芦苇绿头鸭 / Reed Mallard Duck
 *
 * V3.2 Avian Waterfowl Craft & Rig Highlights:
 * - Iconic drake mallard plumage lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   metallic emerald-green head & neck, crisp white neck ring, warm chestnut breast,
 *   silver-grey vermiculated flanks, curled ink-black tail feathers (`tail_0`), and
 *   broad ginger-yellow duck bill (`oralSculpt`, `oral: mouth.meta`) with independent `jaw`.
 * - Strict 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   featuring the signature iridescent blue-violet speculum patch bordered in white & black.
 * - Bipedal orange-red webbed feet (`leg_L/R_upper -> leg_L/R_lower -> foot_L/R`) resting
 *   flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`)
 *   and bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` bill anchor).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';

export const ASSET_ID = 'c2_fauna_reed_mallard_duck';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE_M = 0.01;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Classic drake mallard palette (never 0)
const PAL = Object.freeze({
  // Metallic iridescent emerald-green drake head & neck
  emeraldDark: 0x0e4736,
  emeraldMid: 0x156e52,
  emeraldSheen: 0x249970,
  emeraldTeal: 0x187c74,
  // Crisp white neck collar
  neckWhite: 0xf4f2ea,
  // Warm chestnut-mahogany breast
  chestDark: 0x5c261b,
  chestMid: 0x7d3625,
  chestWarm: 0x994832,
  // Silver-grey vermiculated body feathers & brown back
  bodyLight: 0xc2c6c8,
  bodySilver: 0xa2a7aa,
  bodySlate: 0x7a8085,
  backBrown: 0x5e5043,
  underCore: 0x6b6761,
  // Wing speculum (iridescent royal blue-violet bordered in white & ink black)
  specBlue: 0x2648b8,
  specViolet: 0x4b38a8,
  specWhite: 0xf2f0eb,
  specBlack: 0x1c1e24,
  flightDark: 0x474548,
  // Curled ink-black drake tail & white outer tail edges
  tailBlack: 0x1a1c22,
  tailCream: 0xe6e2d5,
  // Broad flat ginger-yellow duck bill & dark nail
  billGold: 0xe5a92c,
  billBright: 0xf2c14b,
  billShadow: 0xc4861e,
  billNail: 0x2b241c,
  // Eyes & vivid orange-red webbed feet
  eyeDark: 0x181515,
  eyeGlint: 0xe0e8f0,
  footOrange: 0xe35a1e,
  footBright: 0xf27a35,
  footWeb: 0xc74718,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0xb55d62,
  tongue: 0xd97a7e,
});

function shadeEmeraldHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y >= 36 && n > 0.55) return PAL.emeraldSheen;
  if (Math.abs(x) >= 5 && n > 0.5) return PAL.emeraldTeal;
  return n > 0.35 ? PAL.emeraldMid : PAL.emeraldDark;
}

function shadeMallardBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Warm chestnut-brown breast forward (z >= 4)
  if (z >= 4 && v < 0.35) {
    if (n > 0.65) return PAL.chestWarm;
    return n > 0.25 ? PAL.chestMid : PAL.chestDark;
  }
  // Ink-black rump at rear (z <= -16)
  if (z <= -16) {
    return v < -0.2 ? PAL.tailCream : PAL.tailBlack;
  }
  // Brownish-slate mantle across upper back
  if (v > 0.45 && Math.abs(x) <= 7) {
    return n > 0.45 ? PAL.backBrown : PAL.bodySlate;
  }
  // Vermiculated silver-grey flanks & pale belly
  if (v < -0.45) return PAL.bodyLight;
  return ((x + z) & 2) === 0 ? PAL.bodyLight : (n > 0.4 ? PAL.bodySilver : PAL.bodySlate);
}

export const DUCK_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'forage',
  strideHz: 2.35,
  sway: 0.085,
  lateral: 0.068,
  counter: 0.055,
  tailLag: 0.42,
  crestLag: 0.24,
  breathHz: 0.62,
  breath: 0.012,
  curiosity: 0.35,
  windup: 0.28,
  strike: 0.13,
  recovery: 0.34,
});

export const DUCK_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const DUCK_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.55], ry: [-0.65, 0.65], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.45], ry: [-0.55, 0.55], rz: [-0.22, 0.22] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-1.1, 0.9] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 1.1] }),
});

// Continuous streamlined mallard drake profile [z, centreY, rx, ry] from curled tail (-28) to broad bill (+34)
const DUCK_SECTIONS = axialProfile([
  [-28, 19.0, 2.8, 3.0],
  [-20, 17.5, 7.6, 6.6],
  [-8, 16.5, 11.4, 9.2],
  [6, 18.0, 11.2, 9.4],
  [14, 24.5, 6.8, 7.0],
  [18, 32.5, 6.8, 6.8],
  [24, 33.0, 7.4, 7.2],
  [30, 32.6, 6.6, 5.6],
  [34, 32.2, 4.8, 3.6],
]);

// Bipedal avian motionFit (`preset: 'humanoid'`, L/R webbed foot contacts at y = 0 + bill anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const DUCK_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.16]),
      ...FIT_FRAME,
    }),
  ]),
});

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 32, 16];
  const mouth = oralSculpt(DUCK_SECTIONS, {
    hinge: jawHinge,
    lip: () => 33,
    tip: 33,
    baleen: false,
    skin: (x, y, z) => {
      if (z >= 25) {
        if (z >= 33 && Math.abs(x) <= 2) return PAL.billNail;
        return y >= 34 ? PAL.billBright : PAL.billGold;
      }
      return shadeEmeraldHead(x, y, z);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: DUCK_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? DUCK_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? DUCK_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? DUCK_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      // 4-segment wing flap & fold kinematics for fly/swim/waddle
      const isFly = clip === 'fly' || clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const flap = isFly ? Math.sin(t * 8.5) : isGlide ? 0.12 * Math.sin(t * 2) : 0.04 * Math.sin(t * 2.5);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.55 * flap : isGlide ? 0.15 : -0.12 + 0.05 * flap);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.45 * Math.sin(t * 8.5 - 0.45) : 0);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.4 * Math.sin(t * 8.5 - 0.9) : 0);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.35 * Math.sin(t * 8.5 - 1.35) : 0);
        }
      }
    },
  });

  const part = sculptor(rigHandle);

  // 1. AXIAL WATERFOWL BODY: pelvis -> torso -> neck_0 + curled drake tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -20, to: -4, pivot: -12, bend: 0.3 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 14, pivot: -4, bend: 0.28 },
    { name: 'neck_0', parent: 'torso', from: 14, to: 19, pivot: 14, bend: 0.44 },
    { name: 'tail_0', parent: 'pelvis', from: -28, to: -20, pivot: -20, bend: 0.48 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isNeck = name === 'neck_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(DUCK_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = DUCK_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-14), evenLo(6), zLo],
      [14, 38, zHi],
      ({ point, loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = DUCK_SECTIONS(pivot);
          const hubR = Math.max(2.2, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-28, Math.min(34, pivot + dir * 3));
          const [pCy] = DUCK_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(DUCK_SECTIONS, from, to, (x, y, z, v) => {
          if (isNeck) {
            // Crisp white neck ring separating chestnut chest from metallic emerald neck
            if (y >= 24 && y <= 26) return PAL.neckWhite;
            if (y > 26) return shadeEmeraldHead(x, y, z);
            return shadeMallardBody(x, y, z, v);
          }
          if (isTail) {
            return Math.abs(x) >= 2 && y <= 19 ? PAL.tailCream : PAL.tailBlack;
          }
          return shadeMallardBody(x, y, z, v);
        });

        // Signature upward-curled ink-black drake tail feathers at rear tip
        if (isTail) {
          rod(
            [
              [0, 19, -25, 1.8],
              [0, 23, -27, 1.4],
              [0, 25, -24, 1.0],
            ],
            PAL.tailBlack
          );
        }
      }
    );
  }

  // 2. HEAD: Iridescent emerald-green drake head + broad flat ginger-yellow upper bill (`oralSculpt.upper`)
  const headPlug = loftSocketPlug(DUCK_SECTIONS, 18, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 32, 18],
    [evenLo(-12), evenLo(24), evenLo(Math.min(10, headPlug.from))],
    [12, 42, 36],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.emeraldDark);
      // Solid cranial throat housing behind jaw hinge
      fillEllipsoid(point, 0, 32, 15, 9.6, 7.2, 6.6, PAL.throat);

      loft(DUCK_SECTIONS, 18, 34, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 33) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        if (z >= 25) {
          if (z >= 33 && Math.abs(x) <= 2) return PAL.billNail;
          return y >= 34 ? PAL.billBright : PAL.billGold;
        }
        return shadeEmeraldHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Glossy dark mallard eyes with crisp white glint
      for (const s of [-1, 1]) {
        point(s * 6, 36, 22, PAL.eyeDark);
        point(s * 6, 37, 22, PAL.eyeDark);
        point(s * 6, 37, 23, PAL.eyeGlint);
      }
    }
  );

  // 3. JAW: Independent hinged lower ginger-yellow duck bill (`oralSculpt.lower` + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(24), evenLo(12)],
    [10, 36, 35],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(DUCK_SECTIONS, jawHinge[2], 33, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. STRICT 4-SEGMENT AVIAN WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Features silver-grey scapulars, iridescent blue-violet speculum bordered in white & black, and dark primaries.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 10;
    const x1 = s * 18;
    const x2 = s * 27;
    const x3 = s * 36;

    // Segment 1: wing shoulder
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 20, 4],
      [evenLo(Math.min(x0, x1) - 3), evenLo(14), evenLo(-6)],
      [Math.max(x0, x1) + 3, 25, 10],
      ({ point, rod }) => {
        rod(
          [
            [x0, 20, 4, 3.0],
            [x1, 20, 2, 2.6],
          ],
          PAL.backBrown
        );
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
          for (let z = -3; z <= 6; z++) {
            point(x, 19, z, PAL.bodySilver);
            point(x, 20, z, z <= 0 ? PAL.backBrown : PAL.bodyLight);
          }
        }
      }
    );

    // Segment 2: wing inner (displays the signature iridescent blue-violet speculum patch!)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 20, 2],
      [evenLo(Math.min(x1, x2) - 3), evenLo(14), evenLo(-10)],
      [Math.max(x1, x2) + 3, 24, 8],
      ({ point, rod }) => {
        rod(
          [
            [x1, 20, 2, 2.4],
            [x2, 20, 1, 2.2],
          ],
          PAL.bodySlate
        );
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          for (let z = -7; z <= 4; z++) {
            let col = PAL.bodySlate;
            if (z === -7 || z === -1) col = PAL.specWhite;
            else if (z === -6 || z === -2) col = PAL.specBlack;
            else if (z >= -5 && z <= -3) col = (x & 1) === 0 ? PAL.specBlue : PAL.specViolet;
            else if (z >= 1) col = PAL.backBrown;
            point(x, 19, z, col);
            point(x, 20, z, col);
          }
        }
      }
    );

    // Segment 3: wing wrist (outer speculum border & secondary flight feathers)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 20, 1],
      [evenLo(Math.min(x2, x3) - 3), evenLo(14), evenLo(-11)],
      [Math.max(x2, x3) + 3, 24, 6],
      ({ point, rod }) => {
        rod(
          [
            [x2, 20, 1, 2.0],
            [x3, 20, -1, 1.7],
          ],
          PAL.flightDark
        );
        for (let x = Math.min(x2, x3); x <= Math.max(x2, x3); x++) {
          const t = Math.abs(x - x2) / Math.max(1, Math.abs(x3 - x2));
          const zMin = Math.round(-8 + t * 2);
          for (let z = zMin; z <= 3; z++) {
            const col = z === zMin ? PAL.specWhite : z <= -3 ? PAL.flightDark : PAL.bodySlate;
            point(x, 19, z, col);
            point(x, 20, z, col);
          }
        }
      }
    );

    // Segment 4: wing tip (tapering dark primary pinions)
    const x4 = s * 43;
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 20, -1],
      [evenLo(Math.min(x3, x4) - 2), evenLo(15), evenLo(-9)],
      [Math.max(x3, x4) + 2, 23, 4],
      ({ point, rod }) => {
        rod(
          [
            [x3, 20, -1, 1.5],
            [x4, 20, -3, 1.0],
          ],
          PAL.flightDark
        );
        for (let x = Math.min(x3, x4); x <= Math.max(x3, x4); x++) {
          const t = Math.abs(x - x3) / Math.max(1, Math.abs(x4 - x3));
          const zMin = Math.round(-6 + t * 3);
          for (let z = zMin; z <= 1; z++) {
            point(x, 19, z, PAL.flightDark);
            point(x, 20, z, z === 1 ? PAL.specBlack : PAL.flightDark);
          }
        }
      }
    );
  }

  // 5. BIPEDAL ORANGE-RED WEBBED FEET: leg_L/R_upper -> leg_L/R_lower -> foot_L/R (grounded at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 5;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 12, -3],
      [evenLo(lx - 4), evenLo(6), evenLo(-7)],
      [lx + 4, 15, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 13, -3, 2.6],
            [lx, 8, -4, 1.8],
          ],
          (x, y) => (y >= 11 ? PAL.bodySilver : PAL.footOrange)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 8, -4],
      [evenLo(lx - 3), evenLo(3), evenLo(-7)],
      [lx + 3, 10, 1],
      ({ rod }) => {
        rod(
          [
            [lx, 8, -4, 1.6],
            [lx, 4, -2, 1.5],
          ],
          PAL.footOrange
        );
      }
    );

    // Broad orange-red webbed duck paddle resting flush at y = 0..1 (survives LOD1 step=2 at y = 0)
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -2],
      [evenLo(lx - 5), 0, evenLo(-6)],
      [lx + 5, 6, 7],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4, -2, 1.5],
            [lx, 1, -1, 1.5],
          ],
          PAL.footOrange
        );
        // Fan-shaped 3-toed webbed orange duck foot at y = 0..1
        for (let z = -3; z <= 5; z++) {
          const halfW = z <= -1 ? 1 : Math.min(4, Math.round(1 + (z + 1) * 0.55));
          for (let dx = -halfW; dx <= halfW; dx++) {
            const isToe = dx === 0 || Math.abs(dx) === halfW;
            point(lx + dx, 0, z, isToe ? PAL.footOrange : PAL.footWeb);
            point(lx + dx, 1, z, isToe ? PAL.footBright : PAL.footWeb);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '芦苇绿头鸭',
    nameEn: 'Reed Mallard Duck',
    lore: '栖息于芦苇沼泽与清溪浅湾的雄性绿头鸭，翡翠绿金属光泽头颈配鲜明白色颈环，双翼展开时蓝紫翼镜熠熠生辉，善在浅水摇摆觅食与低空掠飞。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'duck', 'mallard', 'avian', 'waterfowl'],
    sizeTier: 'small_fauna',
    bodySizeM: 0.62,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: DUCK_MOTION_PROFILE,
        availableActions: DUCK_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '芦苇绿头鸭',
  nameEn: 'Reed Mallard Duck',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['fauna', 'wildlife', 'duck', 'mallard', 'avian', 'waterfowl']),
  motionProfile: DUCK_MOTION_PROFILE,
  availableActions: DUCK_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
