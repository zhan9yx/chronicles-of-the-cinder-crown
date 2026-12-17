import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'c6_mnt_nightshade_panther';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.019;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_tail_sweep',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.92,
  breathHz: 0.38,
  breath: 0.014,
  sway: 0.062,
  lateral: 0.028,
  counter: 0.055,
  tailLag: 0.68,
  curiosity: 0.16,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.48,
});

function makePalette() {
  return {
    peltObsidian: paint('fur', 0x191a21),
    peltDusk: paint('fur', 0x26263a),
    peltSlate: paint('fur', 0x3b3d54),
    rosetteViolet: paint('fur', 0x56398f),
    silver: paint('metal', 0xc8d3e0),
    silverDark: paint('metal', 0x6f7c8e),
    eyeViolet: paint('glaze', 0xb366ff),
    amethyst: paint('glaze', 0x9b5de5),
    leather: paint('silk', 0x3e291c),
    leatherDark: paint('silk', 0x261810),
    clawIvory: paint('ashlar', 0xe8e2d5),
    pawPad: paint('ashlar', 0x231e2a),
    oralGumHex: 0x6b2836,
    oralPalateHex: 0x4f1c28,
    oralTongueHex: 0xa83e54,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-28, 36.0, 6.2, 6.4],
    [-18, 38.5, 9.6, 8.8],
    [-5, 36.5, 8.4, 8.2],
    [8, 37.5, 10.6, 10.2],
    [20, 38.5, 9.4, 9.2],
    [27, 43.0, 6.6, 6.8],
    [34, 46.5, 6.2, 6.2],
    [39, 46.0, 6.4, 6.0],
    [44, 44.0, 4.4, 4.6],
    [48, 43.0, 3.2, 3.4],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x++) {
    for (let y = sy; y <= ey; y++) {
      for (let z = sz; z <= ez; z++) {
        point(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.30, 0.34], ry: [-0.30, 0.30], rz: [-0.20, 0.20] }),
    torso: jointLimits('torso', false, { rx: [-0.30, 0.34], ry: [-0.34, 0.34], rz: [-0.20, 0.20] }),
    neck: jointLimits('neck', false, { rx: [-0.50, 0.95], ry: [-0.55, 0.55], rz: [-0.28, 0.28] }),
    head: jointLimits('head', false, { rx: [-0.45, 0.70], ry: [-0.55, 0.55], rz: [-0.26, 0.26] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.62], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.65, 0.75], ry: [-0.70, 0.70], rz: [-0.35, 0.35] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.65, 0.65], ry: [-0.70, 0.70], rz: [-0.35, 0.35] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.65, 0.65], ry: [-0.70, 0.70], rz: [-0.35, 0.35] }),
    tail_3: jointLimits('tail_3', false, { rx: [-0.65, 0.65], ry: [-0.70, 0.70], rz: [-0.35, 0.35] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.25, 1.20], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.25, 1.20], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'canid',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'saddle_rider_primary', bone: 'torso', at: [0, 11 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'muzzle', bone: 'head', at: [0, -3 * vs, 14 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyPantherMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Sinuous balancing feline tail
  const tail = ['tail_0', 'tail_1', 'tail_2', 'tail_3'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 2.8 - i * 0.65;
    if (a === 'attack_tail_sweep' || a === 'special') {
      j.rotation.y += 0.42 * Math.sin(t * 6.0 - i * 0.45);
      j.rotation.x += 0.14 * Math.cos(ph);
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x += 0.18 + 0.08 * Math.sin(ph * 1.6);
      j.rotation.y += 0.12 * Math.sin(ph);
    } else if (a === 'sleep') {
      j.rotation.y += 0.24;
      j.rotation.x -= 0.08;
    } else {
      j.rotation.y += 0.22 * Math.sin(ph);
      j.rotation.x += 0.08 * Math.cos(ph * 0.8);
    }
  }

  // Graze lowers snout close to ground with subtle jaw motion
  if (a === 'graze') {
    const dip = 0.5 + 0.5 * Math.sin(t * 1.3);
    if (n.neck) n.neck.rotation.x += 0.68 + 0.12 * dip;
    if (n.head) n.head.rotation.x += 0.34 - 0.06 * dip;
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.08 * Math.abs(Math.sin(t * 4.2));
  } else if (a === 'prowl') {
    if (n.neck) n.neck.rotation.x += 0.24;
    if (n.head) n.head.rotation.x -= 0.14;
  } else if (a === 'roar' || a === 'attack_bite' || a === 'attack_pounce' || a === 'attack') {
    const snap = Math.max(0, Math.sin(t * 5.8));
    if (n.neck) n.neck.rotation.x -= 0.16 * snap;
    if (n.jaw) n.jaw.rotation.x += 0.46 * snap;
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.42;
    if (n.head) n.head.rotation.x += 0.22;
  }
}

export function buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const pantherSkin = (x, y, z, v, u) => {
    // Subtle dark-violet shadow rosettes across midnight-indigo flanks
    if (z >= -24 && z <= 22 && v > -0.25 && Math.abs(u) > 0.38) {
      const rx = ((x * 3 + z * 5) & 15);
      const ry = ((y * 5 - z * 3) & 15);
      if (rx < 3 && ry < 3) return pal.rosetteViolet(x, y, z);
    }
    if (v > 0.45) return pal.peltObsidian(x, y, z);
    if (v < -0.45) return pal.peltSlate(x, y, z);
    return ((x + y + z) & 3) === 0 ? pal.peltDusk(x, y, z) : pal.peltObsidian(x, y, z);
  };

  const jawHinge = [0, 42, 36];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 43.2 - (z - 36) * 0.14,
    tip: 48,
    baleen: false,
    skin: pantherSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    ASSET_ID,
    VOXEL_SIZE,
    'quadruped',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyPantherMotion,
    },
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]
  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (muscular feline haunches & rear scout-saddle crupper strap)
  const pelvisPlug = loftSocketPlug(profile, 0, 1, 0.22, 2);
  part('pelvis', 'root', [0, 37, -16], [-12, 26, -30], [12, 50, pelvisPlug.to + 2], ({ point, loft }) => {
    loft(profile, -28, 0, pantherSkin);
    pelvisPlug.draw(loft, pal.peltObsidian);
    // Supple leather crupper strap with silver buckle over croup
    box(point, -2, 46, -21, 2, 48, -4, pal.leather);
    box(point, -2, 47, -18, 2, 49, -15, pal.silver);
  });

  // 2. Torso (lithe barrel, lightweight leather scout saddle, silver-trimmed chest harness)
  const torsoBackPlug = loftSocketPlug(profile, -1, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 20, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 37, 0], [-13, 25, torsoBackPlug.from - 2], [13, 53, torsoFrontPlug.to + 2], ({ point, rod, loft }) => {
    loft(profile, -1, 20, pantherSkin);
    torsoBackPlug.draw(loft, pal.peltObsidian);
    torsoFrontPlug.draw(loft, pal.peltObsidian);
    // Lightweight soft-leather scout saddle & silver-trimmed low cantle/pommel
    box(point, -7, 45, -6, 7, 48, 8, pal.leather);
    box(point, -6, 48, -7, 6, 51, -4, pal.leatherDark);
    box(point, -5, 49, -7, 5, 51, -5, pal.silver);
    box(point, -2, 50, -7, 2, 52, -5, pal.amethyst);
    box(point, -5, 48, 6, 5, 50, 8, pal.silver);
    // Silver-buckled leather girth & chest breastplate crescent
    for (const side of [-1, 1]) {
      rod([[side * 10, 44, 2, 0.9], [side * 9.5, 29, 2, 0.9]], pal.leather);
      box(point, side * 10, 36, 1, side * 11, 39, 3, pal.silver);
      rod([[side * 9.5, 44, 10, 0.9], [side * 7.5, 38, 20, 0.9]], pal.leather);
    }
    // Silver crescent chest guard with luminous amethyst brooch
    box(point, -6, 35, 19, 6, 41, 21, pal.silver);
    box(point, -2, 36, 21, 2, 40, 22, pal.amethyst);
  });

  // 3. Neck (sleek feline neck + silver-trimmed scout collar)
  const neckBackPlug = loftSocketPlug(profile, 20, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 34, 1, 0.22, 2);
  part('neck', 'torso', [0, 40, 20], [-10, 31, neckBackPlug.from - 2], [10, 55, neckFrontPlug.to + 2], ({ point, loft }) => {
    loft(profile, 20, 34, pantherSkin);
    neckBackPlug.draw(loft, pal.peltObsidian);
    neckFrontPlug.draw(loft, pal.peltObsidian);
    // Sleek leather & silver scout collar
    box(point, -7, 38, 25, 7, 48, 28, pal.leather);
    box(point, -7, 39, 26, 7, 47, 27, pal.silver);
    box(point, -2, 36, 27, 2, 39, 29, pal.amethyst);
  });

  // 4. Head (broad feline skull, OralSculpt upper mouth, luminous violet eyes, ears & upper fangs)
  const headPlug = loftSocketPlug(profile, 34, -1, 0.20, 2);
  part('head', 'neck', [0, 46, 34], [-9, 38, headPlug.from - 2], [9, 58, 50], ops => {
    const { point, rod, loft } = ops;
    loft(profile, 34, 48, mouth.upper);
    headPlug.draw(loft, pal.peltObsidian);
    mouth.dentition(ops, true);
    // Silver scout brow circlet & forehead amethyst jewel
    box(point, -4, 51, 38, 4, 52, 41, pal.silver);
    box(point, -1, 51, 41, 1, 53, 42, pal.amethyst);
    // Pointed feline ears, luminous violet eyes & curved ivory upper canine fangs
    for (const side of [-1, 1]) {
      rod([[side * 4.2, 50.5, 36, 1.8], [side * 5.2, 56.5, 35, 0.9]], pal.peltObsidian);
      box(point, side * 4, 52, 36, side * 5, 55, 37, pal.peltSlate);
      // Luminous violet predator eyes
      box(point, side * 4, 46, 41, side * 6, 48, 43, pal.eyeViolet);
      // Prominent ivory upper saber fangs
      rod([[side * 2.5, 42, 46, 0.9], [side * 2.5, 39, 46.5, 0.6]], pal.clawIvory);
    }
    // Dark feline nose tip
    box(point, -1, 43, 48, 1, 44, 49, pal.pawPad);
  });

  // 5. Jaw (OralSculpt lower jaw + lower feline fangs & solid chin for LOD1 robustness)
  part('jaw', 'head', jawHinge, [-7, 36, 35], [7, 46, 49], ops => {
    const { point, rod, loft } = ops;
    loft(profile, jawHinge[2], 48, mouth.lower);
    mouth.condyle(ops);
    mouth.dentition(ops, false);
    // Solid lower mandible chin & paired ivory lower canine fangs (guarantees non-empty LOD1)
    box(point, -3, 38, 38, 3, 40, 46, pal.peltObsidian);
    for (const side of [-1, 1]) {
      rod([[side * 2.2, 40, 45, 0.8], [side * 2.2, 42.5, 45.5, 0.5]], pal.clawIvory);
    }
  });

  // 6. Long S-Curved 4-Segment Balancing Panther Tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  part('tail_0', 'pelvis', [0, 38, -27], [-5, 29, -39], [5, 42, -24], ({ rod }) => {
    rod([[0, 38, -27, 2.5], [0, 33, -36, 2.2]], pal.peltObsidian);
  });

  part('tail_1', 'tail_0', [0, 33, -36], [-5, 21, -49], [5, 36, -34], ({ rod }) => {
    rod([[0, 33, -36, 2.2], [0, 24, -46, 2.0]], pal.peltDusk);
  });

  part('tail_2', 'tail_1', [0, 24, -46], [-5, 19, -59], [5, 28, -44], ({ rod }) => {
    rod([[0, 24, -46, 2.0], [0, 22, -56, 1.8]], pal.peltObsidian);
  });

  part('tail_3', 'tail_2', [0, 22, -56], [-5, 20, -68], [5, 30, -54], ({ rod }) => {
    rod([[0, 22, -56, 1.8], [0, 27, -65, 1.5]], pal.rosetteViolet);
  });

  // 7. Four Articulated 3-Segment Digitigrade Feline Legs (paws strictly flush at y = 0 on LOD0 & LOD1)
  // Using even paw pivot Y = 6 and lo[1] = 0 ensures anchor[1] = 6 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'FL', parent: 'torso', side: -1, hip: [-8, 34, 14], knee: [-8, 19, 12], ankle: [-8, 6, 15], footZ: 16 },
    { key: 'FR', parent: 'torso', side: 1, hip: [8, 34, 14], knee: [8, 19, 12], ankle: [8, 6, 15], footZ: 16 },
    { key: 'BL', parent: 'pelvis', side: -1, hip: [-8, 35, -18], knee: [-8, 18, -24], ankle: [-8, 6, -21], footZ: -20 },
    { key: 'BR', parent: 'pelvis', side: 1, hip: [8, 35, -18], knee: [8, 18, -24], ankle: [8, 6, -21], footZ: -20 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;
    const [ax, ay, az] = leg.ankle;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [hx - 6, ky - 4, Math.min(hz, kz) - 6],
      [hx + 6, hy + 6, Math.max(hz, kz) + 6],
      ({ point, rod }) => {
        rod([[hx, hy, hz, 3.8], [kx, ky, kz, 2.7]], pal.peltObsidian);
        // Silver-trimmed leather bracer guard on forelimbs
        if (leg.key === 'FL' || leg.key === 'FR') {
          box(point, kx - 2, ky + 2, kz + 1, kx + 2, ky + 7, kz + 3, pal.leather);
          box(point, kx - 2, ky + 4, kz + 3, kx + 2, ky + 5, kz + 3, pal.silver);
        }
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 5, ay - 3, Math.min(kz, az) - 5],
      [kx + 5, ky + 4, Math.max(kz, az) + 5],
      ({ rod }) => {
        rod([[kx, ky, kz, 2.6], [ax, ay, az, 2.1]], pal.peltDusk);
      },
    );

    part(
      `leg_${leg.key}_paw`,
      `leg_${leg.key}_lower`,
      leg.ankle,
      [ax - 5, 0, Math.min(az, leg.footZ) - 5],
      [ax + 5, ay + 4, Math.max(az, leg.footZ) + 5],
      ({ point, rod }) => {
        rod([[ax, ay, az, 2.1], [ax, 3, leg.footZ, 2.6]], pal.peltObsidian);
        // Silent plush feline paw strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, ax - 3, 0, leg.footZ - 2, ax + 3, 2, leg.footZ + 3, pal.peltObsidian);
        box(point, ax - 2, 0, leg.footZ - 1, ax + 2, 1, leg.footZ + 2, pal.pawPad);
        // Retractable ivory claws along front toes
        for (const cx of [-2, 0, 2]) {
          box(point, ax + cx, 0, leg.footZ + 3, ax + cx, 1, leg.footZ + 4, pal.clawIvory);
        }
      },
    );
  }

  return r.complete();
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '夜影黑豹',
  nameEn: 'Nightshade Saddled Shadow Panther',
  category: 'creature',
  rigCategory: 'quadruped',
  sculptArchetype: 'shadow_panther',
  defaultPolityId: 'concord_emerald_bough',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '通体乌黑泛幽蓝暗纹的敏捷骑乘大豹，背缚轻量化软皮斥候鞍与银扣胸甲，肉垫落地无声适合林地夜行。',
  tags: Object.freeze(['pets', 'mount', 'creature', 'shadow_panther', 'feline_mount', 'night_scout']),
  combatStats: Object.freeze({ level: 5, maxHp: 58, ac: 16, speed: 11.6 }),
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
