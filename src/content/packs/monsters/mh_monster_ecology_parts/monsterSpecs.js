/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/monsterSpecs.js
 * 24 Original Monster-Hunter-Style Ecological Monster Species Specifications &
 * V2 Sculpted Micro-Voxel Anatomical Builders (`c6_mhe_<monsterSlug>`).
 *
 * Resculpt Wave R1-05 upgrades:
 * - Refined `voxelSizeMeters` from 0.10-0.14m down to `0.052-0.064m` (all <= 0.068m).
 * - Eliminated box-snouts, parallel xylophone dorsal bars, rigid L-brick legs, and thick slab wings.
 * - Powered by `VoxelCraftKernel` tapered spines, 1-voxel thin wing/fin membranes, staggered
 *   angled osteoderm plates, multi-jointed muscular limbs with splayed curved claws, and
 *   dual-tone recessed eyes with 26-neighbor Baked Vertex AO.
 */

import {
  CHANNEL_EMISSIVE,
  CHANNEL_KERATIN,
  CHANNEL_PRIMARY,
  lerpColorHex,
  shadeColorHex,
} from './mhVoxelMesher.js';

/**
 * Shared V2 organic chassis: S-curved splayed saurian / leviathan / amphibian quadruped
 * with muscular barrel ribcage, countershaded belly scutes, 4 articulated elbows/knees,
 * 4-toed curved claws, and tapered fanged skull with recessed dual-tone eyes.
 */
function sculptArticulatedSaurianChassis(g, cfg) {
  const midX = (g.nx - 1) * 0.5;
  const darkBack = cfg.backHex;
  const midHide = cfg.hideHex;
  const lowFlank = shadeColorHex(midHide, 0.86);
  const belly = cfg.bellyHex;

  const torsoColorFn = (_t, x, y) => {
    if (y <= cfg.bellyYMax) return belly;
    if (y >= cfg.backYMin) return darkBack;
    return Math.abs(x - midX) > cfg.ribRx * 0.68 ? lowFlank : midHide;
  };

  // S-curved heavy saurian spine: pelvis -> deep barrel ribcage -> arched muscular neck
  g.sculptSpine(
    [
      { x: midX, y: cfg.pelvisY, z: cfg.torsoZ0, rx: cfg.pelvisRx, ry: cfg.pelvisRy, rz: 3.2 },
      { x: midX, y: cfg.bellyCenterY, z: (cfg.torsoZ0 + cfg.torsoZ1) * 0.48, rx: cfg.ribRx, ry: cfg.ribRy, rz: 4.5 },
      { x: midX, y: cfg.shoulderY, z: cfg.torsoZ1 - 2, rx: cfg.shoulderRx, ry: cfg.shoulderRy, rz: 3.4 },
      { x: midX, y: cfg.neckY, z: cfg.torsoZ1 + 3.5, rx: cfg.neckRx, ry: cfg.neckRy, rz: 2.6 },
    ],
    { channel: CHANNEL_PRIMARY, stepsPerSeg: 10, colorFn: torsoColorFn }
  );

  // Lateral dermal fold ridges along flanks for crisp Baked-AO shadow crease
  g.sculptMirroredSpine(
    [
      { x: midX - cfg.pelvisRx + 0.4, y: cfg.pelvisY - 0.6, z: cfg.torsoZ0 + 2, rx: 1.0, ry: 0.8, rz: 1.4 },
      { x: midX - cfg.ribRx - 0.3, y: cfg.bellyCenterY - 0.8, z: (cfg.torsoZ0 + cfg.torsoZ1) * 0.5, rx: 1.2, ry: 0.9, rz: 1.8 },
      { x: midX - cfg.shoulderRx + 0.3, y: cfg.shoulderY - 0.7, z: cfg.torsoZ1 - 2, rx: 1.0, ry: 0.8, rz: 1.4 },
    ],
    { color: lowFlank, channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
  );

  // Articulated splayed hindlimbs (femur -> outward knee -> muscular shin -> 4-clawed foot)
  g.sculptMirroredArticulatedLimb({
    hip: { x: midX - cfg.pelvisRx + 1.2, y: cfg.pelvisY - 0.2, z: cfg.hindZ, rx: 2.5, ry: 2.6, rz: 2.7 },
    knee: { x: 4.6, y: cfg.pelvisY - 1.4, z: cfg.hindZ - 1.6, rx: 2.0, ry: 2.1, rz: 2.1 },
    ankle: { x: 4.2, y: 1.8, z: cfg.hindZ + 0.4, rx: 1.6, ry: 1.6, rz: 1.8 },
    footX: 4.2,
    footZ: cfg.hindZ + 1.0,
    upperHex: midHide,
    lowerHex: cfg.limbHex,
    footOpts: {
      padR: 2.1,
      padHex: cfg.limbHex,
      clawHex: cfg.clawHex,
      toeOffsets: [-1.8, -0.6, 0.7, 1.9],
      clawLen: 3.2,
    },
  });

  // Articulated splayed forelimbs (deltoid shoulder -> bent elbow -> forearm -> 4-clawed foot)
  g.sculptMirroredArticulatedLimb({
    hip: { x: midX - cfg.shoulderRx + 1.0, y: cfg.shoulderY - 0.4, z: cfg.foreZ, rx: 2.6, ry: 2.7, rz: 2.6 },
    knee: { x: 4.4, y: cfg.shoulderY - 2.2, z: cfg.foreZ - 1.2, rx: 2.0, ry: 2.1, rz: 2.0 },
    ankle: { x: 4.4, y: 1.8, z: cfg.foreZ + 0.8, rx: 1.7, ry: 1.6, rz: 1.8 },
    footX: 4.4,
    footZ: cfg.foreZ + 1.5,
    upperHex: midHide,
    lowerHex: cfg.limbHex,
    footOpts: {
      padR: 2.2,
      padHex: cfg.limbHex,
      clawHex: cfg.clawHex,
      toeOffsets: [-1.9, -0.6, 0.7, 2.0],
      clawLen: 3.4,
    },
  });

  // Tapered predator skull with agape jaws, interlocking fangs & recessed dual-tone eyes
  g.sculptTaperedBeastSkull({
    cx: midX,
    y: cfg.headY,
    zBack: cfg.torsoZ1 + 3.0,
    length: cfg.headLen ?? 10.5,
    halfW: cfg.headHalfW ?? 4.2,
    height: cfg.headH ?? 4.4,
    skullHex: darkBack,
    snoutHex: midHide,
    jawHex: belly,
    fangHex: cfg.clawHex,
    eyeHex: cfg.eyeHex,
    jawDrop: cfg.jawDrop ?? 1.2,
  });
}

/**
 * Shared V2 organic chassis: upright muscular mammal / ungulate / feline / boar quadruped
 * with deep chest, tucked waist, 3-joint hock/elbow legs, and tapered skull.
 */
function sculptArticulatedQuadrupedChassis(g, cfg) {
  const midX = (g.nx - 1) * 0.5;
  const backHex = cfg.backHex;
  const hideHex = cfg.hideHex;
  const bellyHex = cfg.bellyHex;

  const bodyColorFn = (_t, _x, y) => {
    if (y <= cfg.torsoY0 + 1) return bellyHex;
    if (y >= cfg.torsoY1 - 1) return backHex;
    return hideHex;
  };

  // Pelvis haunches -> tucked abdomen -> deep ribcage -> elevated neck
  const waistY = (cfg.torsoY0 + cfg.torsoY1) * 0.5;
  const chestHalfW = cfg.chestRx ?? (midX - cfg.legX + 0.8);
  g.sculptSpine(
    [
      { x: midX, y: waistY + 0.4, z: cfg.torsoZ0, rx: chestHalfW * 0.88, ry: (cfg.torsoY1 - cfg.torsoY0) * 0.46, rz: 3.0 },
      { x: midX, y: waistY + 0.2, z: (cfg.torsoZ0 + cfg.torsoZ1) * 0.44, rx: chestHalfW * 0.78, ry: (cfg.torsoY1 - cfg.torsoY0) * 0.42, rz: 3.5 },
      { x: midX, y: waistY + 0.8, z: cfg.torsoZ1 - 2.5, rx: chestHalfW, ry: (cfg.torsoY1 - cfg.torsoY0) * 0.54, rz: 3.8 },
      { x: midX, y: cfg.headY0 + 0.6, z: cfg.torsoZ1 + 2.2, rx: chestHalfW * 0.62, ry: 2.8, rz: 2.5 },
    ],
    { channel: CHANNEL_PRIMARY, stepsPerSeg: 10, colorFn: bodyColorFn }
  );

  // Hindlegs with muscular thigh, backward-angled hock joint, and grounded hoof/paw
  g.sculptMirroredArticulatedLimb({
    hip: { x: cfg.legX + 1.2, y: waistY, z: cfg.hindZ + 1.0, rx: 2.3, ry: 2.8, rz: 2.6 },
    knee: { x: cfg.legX + 0.4, y: Math.max(4.2, cfg.torsoY0 * 0.58), z: cfg.hindZ - 1.4, rx: 1.6, ry: 1.8, rz: 1.7 },
    ankle: { x: cfg.legX + 0.5, y: 1.6, z: cfg.hindZ + 0.4, rx: 1.35, ry: 1.4, rz: 1.5 },
    footX: cfg.legX + 0.5,
    footZ: cfg.hindZ + 0.8,
    upperHex: hideHex,
    jointHex: cfg.jointHex,
    lowerHex: cfg.limbHex,
    footOpts: {
      padR: cfg.footPadR ?? 1.7,
      padHex: cfg.hoofHex,
      clawHex: cfg.hoofHex,
      toeOffsets: cfg.isClawed ? [-1.3, 0, 1.3] : [-0.7, 0.7],
      clawLen: cfg.isClawed ? 2.6 : 1.6,
      dewclaw: Boolean(cfg.isClawed),
    },
  });

  // Forelegs with scapular muscle, slight elbow bend, and grounded hoof/paw
  g.sculptMirroredArticulatedLimb({
    hip: { x: cfg.legX + 1.1, y: waistY + 0.5, z: cfg.foreZ, rx: 2.3, ry: 2.9, rz: 2.4 },
    knee: { x: cfg.legX + 0.5, y: Math.max(4.2, cfg.torsoY0 * 0.56), z: cfg.foreZ - 0.8, rx: 1.6, ry: 1.7, rz: 1.6 },
    ankle: { x: cfg.legX + 0.6, y: 1.6, z: cfg.foreZ + 0.6, rx: 1.35, ry: 1.4, rz: 1.5 },
    footX: cfg.legX + 0.6,
    footZ: cfg.foreZ + 1.0,
    upperHex: hideHex,
    jointHex: cfg.jointHex,
    lowerHex: cfg.limbHex,
    footOpts: {
      padR: cfg.footPadR ?? 1.7,
      padHex: cfg.hoofHex,
      clawHex: cfg.hoofHex,
      toeOffsets: cfg.isClawed ? [-1.4, 0, 1.4] : [-0.7, 0.7],
      clawLen: cfg.isClawed ? 2.8 : 1.6,
      dewclaw: Boolean(cfg.isClawed),
    },
  });

  // Tapered beast skull
  g.sculptTaperedBeastSkull({
    cx: midX,
    y: cfg.headY0 + 1.2,
    zBack: cfg.torsoZ1 + 1.8,
    length: cfg.headLen ?? 9.2,
    halfW: cfg.headHalfW ?? 3.6,
    height: (cfg.headY1 - cfg.headY0) + 0.8,
    skullHex: backHex,
    snoutHex: cfg.snoutHex,
    jawHex: shadeColorHex(cfg.snoutHex, 0.86),
    fangHex: cfg.isClawed ? 0xfafaf9 : cfg.snoutHex,
    eyeHex: cfg.eyeHex,
    jawDrop: cfg.jawDrop ?? 0.9,
  });
}

/**
 * Shared V2 organic chassis: bipedal winged wyvern / giant raptor with digitigrade 3-taloned
 * legs, keeled chest, S-curved neck, fanged/beaked skull, AND 1-voxel thin spread wing
 * membranes supported by radiating wing-finger phalanges.
 */
function sculptArticulatedWingedBiped(g, cfg) {
  const midX = (g.nx - 1) * 0.5;
  const cz = cfg.chestZ ?? Math.round(g.nz * 0.44);

  // Digitigrade wyvern/raptor hindlegs: muscular thigh -> backward hock -> tarsus -> 3 splayed talons
  g.sculptMirroredArticulatedLimb({
    hip: { x: midX - 4.4, y: 12.5, z: cz - 2.0, rx: 2.5, ry: 3.0, rz: 2.8 },
    knee: { x: midX - 4.8, y: 7.2, z: cz - 4.4, rx: 1.8, ry: 2.0, rz: 1.9 },
    ankle: { x: midX - 4.5, y: 1.8, z: cz - 1.0, rx: 1.5, ry: 1.5, rz: 1.6 },
    footX: midX - 4.5,
    footZ: cz - 0.5,
    upperHex: cfg.hideHex,
    lowerHex: cfg.limbHex,
    footOpts: {
      padR: 2.0,
      padHex: cfg.limbHex,
      clawHex: cfg.clawHex,
      toeOffsets: [-1.8, 0, 1.8],
      clawLen: 3.6,
      dewclaw: true,
    },
  });

  // Inclined keeled dragon/raptor torso -> S-curved neck
  g.sculptSpine(
    [
      { x: midX, y: 11.5, z: cz - 5.5, rx: 3.6, ry: 3.4, rz: 3.0 },
      { x: midX, y: 14.2, z: cz, rx: 4.8, ry: 4.4, rz: 3.8 },
      { x: midX, y: 17.5, z: cz + 4.8, rx: 3.5, ry: 3.4, rz: 2.8 },
      { x: midX, y: 21.8, z: cz + 7.5, rx: 2.6, ry: 2.6, rz: 2.4 },
      { x: midX, y: 24.0, z: cz + 10.6, rx: 2.5, ry: 2.4, rz: 2.2 },
    ],
    {
      channel: CHANNEL_PRIMARY,
      stepsPerSeg: 9,
      colorFn: (_t, x, y, z) => {
        if (z >= cz - 1 && y <= 13.5 && Math.abs(x - midX) <= 2.6) return cfg.bellyHex;
        if (y >= 17.5 && Math.abs(x - midX) <= 2.0) return cfg.backHex;
        return cfg.hideHex;
      },
    }
  );

  // Tapered skull with beak/fangs & dual-tone eyes
  g.sculptTaperedBeastSkull({
    cx: midX,
    y: 23.2,
    zBack: cz + 10.5,
    length: cfg.headLen ?? 9.5,
    halfW: 3.2,
    height: 3.8,
    skullHex: cfg.backHex,
    snoutHex: cfg.beakHex,
    jawHex: shadeColorHex(cfg.beakHex, 0.84),
    fangHex: cfg.clawHex,
    eyeHex: cfg.eyeHex,
    jawDrop: 1.1,
  });

  // Articulated leading-edge wing-arm spar: shoulder -> elbow -> wrist apex -> wingtip
  const sh = { x: midX - 4.0, y: 16.8, z: cz + 3.0 };
  const elb = { x: midX - 9.2, y: 19.8, z: cz + 1.2 };
  const wrist = { x: 4.2, y: 24.2, z: cz + 2.6 };
  const tipOuter = { x: 1.2, y: 20.4, z: cz - 6.5 };
  const fingerMid = { x: 2.8, y: 15.6, z: cz - 8.2 };
  const fingerInner = { x: 7.4, y: 13.4, z: cz - 7.0 };
  const flankRoot = { x: midX - 3.6, y: 13.2, z: cz - 3.5 };

  // 1-voxel thin wing membranes stretched between radiating wing-finger bones!
  const memCh = cfg.membraneChannel ?? CHANNEL_PRIMARY;
  const edgeCol = shadeColorHex(cfg.membraneHex, 0.78);
  g.sculptMirroredMembrane(wrist, tipOuter, fingerMid, {
    color: cfg.membraneHex,
    edgeColor: edgeCol,
    channel: memCh,
    thickness: 1,
    steps: 24,
  });
  g.sculptMirroredMembrane(wrist, fingerMid, fingerInner, {
    color: shadeColorHex(cfg.membraneHex, 0.94),
    edgeColor: edgeCol,
    channel: memCh,
    thickness: 1,
    steps: 24,
  });
  g.sculptMirroredMembrane(sh, wrist, fingerInner, {
    color: cfg.membraneHex,
    edgeColor: edgeCol,
    channel: memCh,
    thickness: 1,
    steps: 24,
  });
  g.sculptMirroredMembrane(sh, fingerInner, flankRoot, {
    color: shadeColorHex(cfg.membraneHex, 0.9),
    edgeColor: edgeCol,
    channel: memCh,
    thickness: 1,
    steps: 20,
  });

  // Main wing-arm bones + 2 radiating wing-finger phalanges + hooked wing-thumb claw
  g.sculptMirroredSpine(
    [
      { ...sh, rx: 1.5, ry: 1.5, rz: 1.5 },
      { ...elb, rx: 1.3, ry: 1.3, rz: 1.3 },
      { ...wrist, rx: 1.2, ry: 1.2, rz: 1.2 },
      { ...tipOuter, rx: 0.75, ry: 0.75, rz: 0.75 },
    ],
    { color: cfg.sparHex, channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
  );
  g.sculptMirroredSpine(
    [
      { ...wrist, rx: 0.95 },
      { ...fingerMid, rx: 0.65 },
    ],
    { color: cfg.sparHex, channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
  );
  g.sculptMirroredSpine(
    [
      { ...wrist, rx: 0.95 },
      { ...fingerInner, rx: 0.65 },
    ],
    { color: cfg.sparHex, channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
  );
  // Hooked wing-thumb claw at wrist apex
  g.sculptMirroredSpine(
    [
      { x: wrist.x, y: wrist.y + 0.5, z: wrist.z + 0.5, rx: 0.9 },
      { x: wrist.x - 0.6, y: wrist.y + 2.2, z: wrist.z + 2.4, rx: 0.55 },
    ],
    { color: cfg.clawHex, channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
  );
}

export const MH_MONSTER_SPECS = Object.freeze([
  // 1. cragback_lizard — 岩背巨蜥 (Audit Sample #5 Flagship Complete V2 Resculpt!)
  Object.freeze({
    id: 'c6_mhe_cragback_lizard',
    sculptScale: 0.64,
    monsterSlug: 'cragback_lizard',
    name: '岩背巨蜥',
    nameEn: 'Cragback Clubtail Lizard',
    lore: '常伏于断崖碎石滩晒背，尾端玄武岩骨锤横扫威力惊人，重击翻肚后喉腹软皮最易破防。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.068,
    gridDims: [38, 28, 60],
    exactBounds: { min: { x: -0.748, y: 0, z: -1.258 }, max: { x: 0.748, y: 0.952, z: 1.258 } },
    declaredPrimitives: 110,
    declaredVertices: 6516,
    declaredDrawCalls: 3,
    threatRank: 'C',
    habitatBiome: 'cliff_scree_badlands',
    breakableParts: ['tail_rock_hammer', 'dorsal_basalt_plates', 'jaw_crest'],
    weaknessDamageType: 'bludgeoning_ice',
    primaryStratumIndex: 1,
    dietCategory: 'lithovore',
    trophicTier: 3,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'reptile', 'cragback_lizard', 'breakable_tail'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedSaurianChassis(g, {
        hindZ: 21,
        foreZ: 38,
        torsoZ0: 19,
        torsoZ1: 42,
        pelvisY: 8.6,
        pelvisRx: 5.4,
        pelvisRy: 4.2,
        bellyCenterY: 8.4,
        ribRx: 7.2,
        ribRy: 4.8,
        shoulderY: 9.2,
        shoulderRx: 6.2,
        shoulderRy: 4.5,
        neckY: 11.2,
        neckRx: 4.5,
        neckRy: 3.6,
        bellyYMax: 6.2,
        backYMin: 11.5,
        headY: 11.4,
        headLen: 12.5,
        headHalfW: 4.5,
        headH: 4.8,
        jawDrop: 1.4,
        clawHex: 0xd8cfc0,
        limbHex: 0x524c46,
        hideHex: 0x6e665d,
        bellyHex: 0xd0bf9e,
        backHex: 0x3a3531,
        eyeHex: 0xf59e0b,
      });

      // Vulnerable soft gular throat pouch folds beneath neck
      g.sculptSpine(
        [
          { x: midX, y: 7.4, z: 40, rx: 3.2, ry: 1.5, rz: 2.2 },
          { x: midX, y: 8.8, z: 47, rx: 2.4, ry: 1.4, rz: 2.0 },
        ],
        { color: 0xdecda8, channel: CHANNEL_PRIMARY, stepsPerSeg: 6 }
      );

      // Swept-back angled squamosal & jugal crag horns (zero vertical rabbit-ear blocks!)
      g.sculptMirroredSpine(
        [
          { x: midX - 3.6, y: 14.6, z: 48.0, rx: 1.4, ry: 1.3, rz: 1.4, color: 0x57534e },
          { x: midX - 5.4, y: 16.4, z: 45.2, rx: 1.0, ry: 1.0, rz: 1.1, color: 0xa8a29e },
          { x: midX - 6.6, y: 18.0, z: 42.6, rx: 0.6, ry: 0.65, rz: 0.7, color: 0xe7e5e4 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );
      // Lower jaw cheek spikes
      g.sculptMirroredSpine(
        [
          { x: midX - 3.8, y: 11.2, z: 47.2, rx: 1.1, color: 0x57534e },
          { x: midX - 5.6, y: 10.6, z: 45.4, rx: 0.6, color: 0xd6cfc2 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 4 }
      );

      // Staggered, variable-height, backward-tilted basalt crag dorsal slabs & shoulder boulders
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 20,
        zEnd: 43,
        step: 3,
        yBaseFn: (_z, t) => 12.0 + Math.sin(t * Math.PI) * 1.6,
        maxHeight: 6.2,
        baseRadius: 2.3,
        lateralOffset: 1.7,
        flankOffset: 5.4,
        tiltZ: -2.2,
        baseHex: 0x24201e,
        midHex: 0x57534e,
        tipHex: 0xa8a29e,
        channel: CHANNEL_KERATIN,
      });

      // Subtle glowing geothermal amber fissures deep between dorsal crag plates
      for (const gz of [25, 31, 37]) {
        g.mirroredSet(Math.round(midX - 1), 13, gz, 0xd97706, CHANNEL_EMISSIVE);
      }

      // Dynamic S-curved muscular tail sweeping into massive spiked basalt club-hammer (z = 1..19)
      g.sculptSpine(
        [
          { x: midX, y: 8.2, z: 19.0, rx: 4.2, ry: 3.4, rz: 2.5 },
          { x: midX + 1.2, y: 6.6, z: 14.0, rx: 3.2, ry: 2.6, rz: 2.2 },
          { x: midX - 0.8, y: 5.4, z: 9.2, rx: 2.6, ry: 2.2, rz: 2.0 },
        ],
        {
          channel: CHANNEL_PRIMARY,
          stepsPerSeg: 8,
          colorFn: (_t, _x, y) => (y <= 4.8 ? 0xc7b9a3 : 0x57534e),
        }
      );

      // Asymmetrical fused basalt anvil club-hammer head (z = 1..9) with lateral crag horns & amber core veins
      g.ellipsoid(midX - 0.5, 5.4, 5.2, 5.6, 3.8, 4.4, (ix, iy, iz) => {
        if ((ix + iy + iz) % 7 === 0 && iy >= 4 && iy <= 6) return 0x44403c;
        return iy >= 7 ? 0x57534e : 0x262220;
      }, CHANNEL_KERATIN);

      // Lateral & dorsal impact spikes on the basalt tail-club
      for (const [sx, sy, sz] of [
        [midX - 7.6, 5.6, 5.2],
        [midX + 6.8, 5.6, 5.4],
        [midX - 6.2, 6.2, 2.8],
        [midX + 5.4, 6.2, 2.8],
        [midX - 0.5, 10.4, 5.0],
        [midX - 0.5, 9.6, 2.6],
      ]) {
        g.sculptSpine(
          [
            { x: (sx + midX - 0.5) * 0.5, y: 5.8, z: sz, rx: 1.7, color: 0x44403c },
            { x: sx, y: sy, z: sz - 0.6, rx: 0.7, color: 0xd6cfc2 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
        );
      }
      // Incandescent geothermal mineral crack at hammer impact face
      g.sculptSpine(
        [
          { x: midX - 1.8, y: 5.2, z: 1.4, rx: 0.8 },
          { x: midX + 1.0, y: 6.0, z: 1.4, rx: 0.8 },
        ],
        { color: 0xf59e0b, channel: CHANNEL_EMISSIVE, stepsPerSeg: 4 }
      );
    },
  }),

  // 2. frosthorn_stag — 霜角古鹿
  Object.freeze({
    id: 'c6_mhe_frosthorn_stag',
    monsterSlug: 'frosthorn_stag',
    name: '霜角古鹿',
    nameEn: 'Frosthorn Elder Stag',
    lore: '栖息在针叶雪林冰泉旁，吐息凝结白霜，双角分叉处脆裂怕钝击，折角后寒雾范围大减。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.054,
    gridDims: [40, 48, 48],
    exactBounds: { min: { x: -0.621, y: 0, z: -0.648 }, max: { x: 0.621, y: 1.62, z: 0.648 } },
    declaredPrimitives: 58,
    declaredVertices: 6088,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'boreal_frost_pinewood',
    breakableParts: ['crystalline_frost_antlers', 'hoarfrost_chest_mane'],
    weaknessDamageType: 'fire_bludgeoning',
    primaryStratumIndex: 5,
    dietCategory: 'herbivore',
    trophicTier: 3,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'ecology', 'cervine', 'frosthorn_stag', 'frost_antler'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedQuadrupedChassis(g, {
        legX: 11,
        hindZ: 11,
        foreZ: 28,
        torsoY0: 13,
        torsoY1: 23,
        torsoZ0: 9,
        torsoZ1: 31,
        headY0: 25,
        headY1: 31,
        headLen: 9.5,
        headHalfW: 3.3,
        jawDrop: 0.6,
        hoofHex: 0x1e293b,
        jointHex: 0x64748b,
        limbHex: 0xcbd5e1,
        hideHex: 0x94a3b8,
        bellyHex: 0xf8fafc,
        backHex: 0x475569,
        snoutHex: 0xe2e8f0,
        eyeHex: 0x38bdf8,
        isClawed: false,
      });

      // Layered hoarfrost winter chest mane & white stag tail
      g.sculptSpine(
        [
          { x: midX, y: 13.5, z: 30.5, rx: 4.4, ry: 3.0, rz: 3.2, color: 0xe2e8f0 },
          { x: midX, y: 19.5, z: 33.0, rx: 3.8, ry: 3.4, rz: 2.8, color: 0xf8fafc },
          { x: midX, y: 24.5, z: 33.8, rx: 3.0, ry: 2.5, rz: 2.2, color: 0xf1f5f9 },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
      );
      g.sculptSpine(
        [
          { x: midX, y: 20.5, z: 9.0, rx: 1.6, color: 0x94a3b8 },
          { x: midX, y: 22.8, z: 5.5, rx: 1.2, color: 0xf8fafc },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 5 }
      );

      // Swept cervine ears
      g.sculptMirroredSpine(
        [
          { x: midX - 2.8, y: 30.2, z: 34.5, rx: 1.1, color: 0x94a3b8 },
          { x: midX - 6.2, y: 32.2, z: 33.0, rx: 0.7, color: 0xe2e8f0 },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 5 }
      );

      // Grand 4-branched sweeping crystalline frost-antler crown
      g.sculptMirroredSpine(
        [
          { x: midX - 2.2, y: 31.0, z: 35.2, rx: 1.5, color: 0x38bdf8 },
          { x: midX - 7.5, y: 36.0, z: 33.0, rx: 1.3, color: 0x7dd3fc },
          { x: midX - 13.0, y: 41.5, z: 29.5, rx: 1.0, color: 0xbae6fd },
          { x: midX - 15.5, y: 46.0, z: 31.5, rx: 0.65, color: 0xe0f2fe },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
      );
      // Forward brow tines & glowing upper ice-crystal tines
      g.sculptMirroredSpine(
        [
          { x: midX - 5.2, y: 34.2, z: 34.2, rx: 1.0 },
          { x: midX - 6.8, y: 37.8, z: 39.2, rx: 0.6 },
        ],
        { color: 0xbae6fd, channel: CHANNEL_EMISSIVE, stepsPerSeg: 6 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 10.5, y: 39.0, z: 31.0, rx: 1.0 },
          { x: midX - 11.2, y: 45.2, z: 35.0, rx: 0.6 },
        ],
        { color: 0xe0f2fe, channel: CHANNEL_EMISSIVE, stepsPerSeg: 6 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 13.2, y: 41.8, z: 29.5, rx: 0.9 },
          { x: midX - 17.2, y: 44.8, z: 25.5, rx: 0.55 },
        ],
        { color: 0x7dd3fc, channel: CHANNEL_EMISSIVE, stepsPerSeg: 6 }
      );
    },
  }),

  // 3. redscale_wyvern — 赤鳞飞龙
  Object.freeze({
    id: 'c6_mhe_redscale_wyvern',
    monsterSlug: 'redscale_wyvern',
    name: '赤鳞飞龙',
    nameEn: 'Redscale Ridge Wyvern',
    lore: '盘踞火山熔岩台地高处筑巢，俯冲喷吐火球前胸腔会亮起红光，翼膜与逆鳞是弓箭弱点。',
    category: 'creature',
    rigCategory: 'winged_wyvern',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.064,
    gridDims: [52, 36, 52],
    exactBounds: { min: { x: -1.056, y: 0, z: -0.928 }, max: { x: 1.056, y: 1.344, z: 0.928 } },
    declaredPrimitives: 70,
    declaredVertices: 6776,
    declaredDrawCalls: 3,
    threatRank: 'A',
    habitatBiome: 'volcanic_basalt_mesa',
    breakableParts: ['wing_membranes', 'crimson_crest_horns', 'barbed_flame_tail'],
    weaknessDamageType: 'piercing_water_dragon',
    primaryStratumIndex: 6,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'wyvern', 'redscale_wyvern', 'fire_breather'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedWingedBiped(g, {
        chestZ: 24,
        clawHex: 0x1c1917,
        limbHex: 0x991b1b,
        hideHex: 0xb91c1c,
        bellyHex: 0xd9be91,
        backHex: 0x7f1d1d,
        beakHex: 0x571414,
        sparHex: 0x7f1d1d,
        membraneHex: 0xd97706,
        eyeHex: 0xfef08a,
      });

      // Incandescent flame-sac sternum core visible between keeled chest plates
      g.sculptSpine(
        [
          { x: midX, y: 14.5, z: 27.2, rx: 2.2, ry: 2.0, rz: 1.6 },
          { x: midX, y: 18.0, z: 29.8, rx: 1.8, ry: 1.8, rz: 1.5 },
        ],
        { color: 0xf97316, channel: CHANNEL_EMISSIVE, stepsPerSeg: 6 }
      );

      // Swept draconic crown horns & cheek spikes
      g.sculptMirroredSpine(
        [
          { x: midX - 2.2, y: 26.2, z: 36.2, rx: 1.3, color: 0x292524 },
          { x: midX - 4.0, y: 29.5, z: 32.8, rx: 0.95, color: 0x44403c },
          { x: midX - 5.2, y: 32.2, z: 29.5, rx: 0.6, color: 0xdc2626 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
      );

      // Staggered obsidian-crimson dorsal wyvern spines
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 18,
        zEnd: 32,
        step: 3,
        yBaseFn: (_z, t) => 15.5 + t * 7.5,
        maxHeight: 3.8,
        baseRadius: 1.4,
        lateralOffset: 0.6,
        flankScutes: false,
        tiltZ: -1.8,
        baseHex: 0x1c1917,
        tipHex: 0xef4444,
        channel: CHANNEL_KERATIN,
      });

      // Long S-curved counterbalanced wyvern tail ending in barbed flame-spade mace (z = 2..19)
      g.sculptSpine(
        [
          { x: midX, y: 11.2, z: 18.5, rx: 3.2, ry: 2.8, rz: 2.4 },
          { x: midX + 1.0, y: 8.6, z: 12.0, rx: 2.3, ry: 2.0, rz: 2.2 },
          { x: midX - 0.6, y: 7.4, z: 5.5, rx: 1.6, ry: 1.5, rz: 1.8 },
        ],
        {
          channel: CHANNEL_PRIMARY,
          stepsPerSeg: 9,
          colorFn: (_t, _x, y) => (y <= 7.2 ? 0xd9be91 : 0x991b1b),
        }
      );
      // Barbed obsidian tail spade + lateral tail spikes
      g.sculptMirroredMembrane(
        { x: midX, y: 7.5, z: 6.5 },
        { x: midX - 4.6, y: 8.0, z: 3.4 },
        { x: midX, y: 7.6, z: 1.2 },
        { color: 0x292524, edgeColor: 0xef4444, channel: CHANNEL_KERATIN, thickness: 1, steps: 12 }
      );
    },
  }),

  // 4. mire_king_crab — 沼泥蟹王
  Object.freeze({
    id: 'c6_mhe_mire_king_crab',
    monsterSlug: 'mire_king_crab',
    name: '沼泥蟹王',
    nameEn: 'Mire Carapace King Crab',
    lore: '潜伏芦苇腐泥深潭，背负硬化泥岩甲壳横行，用锤武器敲碎左巨螯关节可逼其吐泡僵直。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.054,
    gridDims: [46, 28, 40],
    exactBounds: { min: { x: -0.729, y: 0, z: -0.567 }, max: { x: 0.729, y: 0.702, z: 0.567 } },
    declaredPrimitives: 52,
    declaredVertices: 5884,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'reed_peat_mire',
    breakableParts: ['crusher_giant_chela', 'mud_crusted_carapace'],
    weaknessDamageType: 'bludgeoning_thunder',
    primaryStratumIndex: 2,
    dietCategory: 'omnivore',
    trophicTier: 3,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'crustacean', 'mire_king_crab', 'giant_chela'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 8 arched multi-segment crab legs grounded cleanly on sharp dactyl tips at y = 0
      for (const [lz, zSkew] of [[10, -2.2], [15, -0.8], [20, 0.8], [25, 2.2]]) {
        g.sculptMirroredSpine(
          [
            { x: 13.0, y: 6.8, z: lz, rx: 1.6, color: 0x9a3412 },
            { x: 6.2, y: 10.2, z: lz + zSkew * 0.6, rx: 1.35, color: 0xc2410c },
            { x: 2.8, y: 4.5, z: lz + zSkew, rx: 1.05, color: 0x7c2d12 },
            { x: 2.0, y: 0.3, z: lz + zSkew * 1.1, rx: 0.75, color: 0x292524 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
        );
        g.mirroredSet(2, 0, Math.round(lz + zSkew * 1.1), 0x1c1917, CHANNEL_KERATIN);
      }

      // Broad vaulted crustacean carapace with pale ventral plastron & serrated marginal teeth
      g.ellipsoid(midX, 9.2, 18.0, 12.2, 5.2, 9.8, (_ix, iy) => {
        if (iy <= 5) return 0xd6c7b2;
        if (iy >= 12) return 0x7c2d12;
        return 0xb45309;
      }, CHANNEL_PRIMARY);

      // Serrated anterolateral carapace rim spikes
      for (const sz of [13, 17, 21, 24]) {
        g.sculptMirroredSpine(
          [
            { x: 11.5, y: 9.2, z: sz, rx: 1.3, color: 0x9a3412 },
            { x: 8.4, y: 10.4, z: sz + 1.2, rx: 0.65, color: 0xfef3c7 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 4 }
        );
      }

      // Craggy hardened peat-mudstone fortress crown on dorsal carapace
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 12,
        zEnd: 23,
        step: 3,
        yBase: 13.2,
        maxHeight: 5.5,
        baseRadius: 2.8,
        lateralOffset: 2.4,
        flankOffset: 6.2,
        tiltZ: -1.4,
        baseHex: 0x44403c,
        midHex: 0x57534e,
        tipHex: 0x84cc16,
        channel: CHANNEL_KERATIN,
      });

      // Stalked compound eyes & foaming bubble mandibles (+Z)
      g.sculptMirroredSpine(
        [
          { x: midX - 3.6, y: 10.8, z: 26.8, rx: 0.9, color: 0x9a3412 },
          { x: midX - 4.2, y: 14.2, z: 28.4, rx: 0.95, color: 0x38bdf8 },
        ],
        { channel: CHANNEL_EMISSIVE, stepsPerSeg: 5 }
      );
      g.mirroredSet(Math.round(midX - 4.2), 14, 29, 0x0f172a, CHANNEL_KERATIN);
      g.ellipsoid(midX, 7.6, 27.8, 3.2, 1.8, 1.6, 0xe0f2fe, CHANNEL_EMISSIVE);

      // Asymmetric massive LEFT crusher chela (x = 4..14, z = 25..38) with white molar teeth
      g.sculptSpine(
        [
          { x: 12.5, y: 7.5, z: 25.0, rx: 2.4, ry: 2.2, rz: 2.4, color: 0x9a3412 },
          { x: 7.5, y: 8.2, z: 29.5, rx: 3.0, ry: 2.8, rz: 2.8, color: 0xc2410c },
          { x: 8.5, y: 6.5, z: 35.5, rx: 3.6, ry: 2.4, rz: 3.4, color: 0x9a3412 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
      );
      // Upper movable dactyl pincer arching over crushing gap
      g.sculptSpine(
        [
          { x: 8.0, y: 10.6, z: 30.5, rx: 2.6, ry: 2.2, rz: 2.2, color: 0xea580c },
          { x: 8.8, y: 11.4, z: 34.5, rx: 2.2, ry: 1.8, rz: 2.0, color: 0xea580c },
          { x: 9.6, y: 8.6, z: 37.5, rx: 1.2, ry: 1.2, rz: 1.2, color: 0xfafaf9 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
      );
      for (const mz of [32, 34, 36]) {
        g.box(8, 8, mz, 10, 9, mz, 0xfafaf9, CHANNEL_KERATIN);
      }

      // Smaller agile RIGHT serrated cutter claw (x = 31..40, z = 25..35)
      g.sculptSpine(
        [
          { x: 33.5, y: 7.5, z: 25.0, rx: 2.0, color: 0x9a3412 },
          { x: 37.5, y: 7.8, z: 29.5, rx: 2.2, color: 0xb45309 },
          { x: 35.5, y: 7.2, z: 34.5, rx: 1.3, color: 0xea580c },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
      );
      g.sculptSpine(
        [
          { x: 37.2, y: 9.8, z: 29.8, rx: 1.5, color: 0xea580c },
          { x: 35.2, y: 9.2, z: 34.2, rx: 0.9, color: 0xfafaf9 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );
    },
  }),

  // 5. prism_beetle — 晶壳甲虫
  Object.freeze({
    id: 'c6_mhe_prism_beetle',
    monsterSlug: 'prism_beetle',
    name: '晶壳甲虫',
    nameEn: 'Prism-Shell Goliath Beetle',
    lore: '夜宿地下石英晶洞吸食矿脉髓液，折光背甲可弹开斩击，趁其振翅散热时刺击腹节见效。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.052,
    gridDims: [40, 28, 48],
    exactBounds: { min: { x: -0.598, y: 0, z: -0.702 }, max: { x: 0.598, y: 0.832, z: 0.702 } },
    declaredPrimitives: 30,
    declaredVertices: 5936,
    declaredDrawCalls: 3,
    threatRank: 'C',
    habitatBiome: 'quartz_geode_cavern',
    breakableParts: ['prism_elytra_carapace', 'forked_rhino_horn'],
    weaknessDamageType: 'piercing_fire',
    primaryStratumIndex: 5,
    dietCategory: 'lithovore',
    trophicTier: 2,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'insect', 'prism_beetle', 'crystal_shell'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 6 barbed jointed beetle legs grounded at y = 0
      for (const [lz, zOff] of [[11, -2.5], [20, 0], [29, 2.5]]) {
        g.sculptMirroredSpine(
          [
            { x: 11.5, y: 6.5, z: lz, rx: 1.6, color: 0x1e293b },
            { x: 5.5, y: 8.2, z: lz + zOff * 0.5, rx: 1.3, color: 0x334155 },
            { x: 2.6, y: 3.4, z: lz + zOff, rx: 1.0, color: 0x0f172a },
            { x: 2.0, y: 0.3, z: lz + zOff + 0.6, rx: 0.75, color: 0x06b6d4 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
        );
        g.mirroredSet(2, 0, Math.round(lz + zOff + 0.6), 0x0f172a, CHANNEL_KERATIN);
      }

      // Segmented dark-indigo ventral abdomen + vaulted iridescent cyan-teal elytra dome
      g.ellipsoid(midX, 9.8, 17.5, 10.2, 5.6, 12.2, (ix, iy, iz) => {
        if (iy <= 6) return iz % 3 === 0 ? 0x312e81 : 0x1e1b4b;
        if (Math.abs(ix - midX) <= 0.8 && iy >= 12) return 0x164e63; // elytra central suture seam
        return iy >= 13 ? 0x22d3ee : 0x0e7490;
      }, CHANNEL_KERATIN);

      // Faceted quartz prism spires erupting along elytra shoulders
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 9,
        zEnd: 24,
        step: 4,
        yBase: 14.2,
        maxHeight: 5.2,
        baseRadius: 2.0,
        lateralOffset: 2.6,
        flankOffset: 5.8,
        tiltZ: -1.5,
        baseHex: 0x0891b2,
        midHex: 0x22d3ee,
        tipHex: 0xa5f3fc,
        channel: CHANNEL_EMISSIVE,
      });

      // Armored pronotum thoracic shield + overhanging thoracic horn
      g.ellipsoid(midX, 10.2, 31.0, 8.2, 4.8, 5.2, 0x155e75, CHANNEL_KERATIN);
      g.sculptSpine(
        [
          { x: midX, y: 13.8, z: 32.5, rx: 2.0, color: 0x155e75 },
          { x: midX, y: 16.5, z: 38.0, rx: 1.2, color: 0x06b6d4 },
          { x: midX, y: 16.0, z: 41.5, rx: 0.7, color: 0xa5f3fc },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
      );

      // Head capsule, golden compound eyes & sweeping Y-forked clypeal rhino horn
      g.ellipsoid(midX, 8.5, 36.2, 4.6, 3.0, 3.2, 0x0f172a, CHANNEL_PRIMARY);
      g.mirroredSet(Math.round(midX - 4.2), 9, 37, 0xfef08a, CHANNEL_EMISSIVE);
      g.mirroredSet(Math.round(midX - 4.2), 9, 36, 0x1e293b, CHANNEL_KERATIN);

      g.sculptSpine(
        [
          { x: midX, y: 8.2, z: 38.2, rx: 1.8, color: 0x0891b2 },
          { x: midX, y: 12.2, z: 42.5, rx: 1.4, color: 0x22d3ee },
          { x: midX, y: 18.2, z: 44.8, rx: 1.2, color: 0x67e8f9 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 0.6, y: 18.2, z: 44.8, rx: 1.1 },
          { x: midX - 4.5, y: 22.8, z: 46.2, rx: 0.65 },
        ],
        { color: 0xa5f3fc, channel: CHANNEL_EMISSIVE, stepsPerSeg: 6 }
      );
    },
  }),

  // 6. shadow_strigibear — 影翼枭熊 (English strictly Shadowwing Strigibear!)
  Object.freeze({
    id: 'c6_mhe_shadow_strigibear',
    monsterSlug: 'shadow_strigibear',
    name: '影翼枭熊',
    nameEn: 'Shadowwing Strigibear',
    lore: '昼伏老树洞夜出巡猎，树干三道深爪痕是领地标记，强光闪耀眼盘可令其扑击失衡坠地。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.054,
    gridDims: [40, 34, 44],
    exactBounds: { min: { x: -0.594, y: 0, z: -0.648 }, max: { x: 0.594, y: 1.134, z: 0.648 } },
    declaredPrimitives: 58,
    declaredVertices: 6932,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'ancient_canopy_timberland',
    breakableParts: ['hooked_raptor_beak', 'foreleg_wing_mantles'],
    weaknessDamageType: 'fire_radiant_flash',
    primaryStratumIndex: 1,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'strigibear', 'shadow_strigibear', 'nocturnal_predator'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedQuadrupedChassis(g, {
        legX: 9,
        hindZ: 10,
        foreZ: 26,
        torsoY0: 10,
        torsoY1: 23,
        torsoZ0: 8,
        torsoZ1: 30,
        headY0: 19,
        headY1: 27,
        headLen: 8.5,
        headHalfW: 4.5,
        jawDrop: 1.0,
        footPadR: 2.2,
        hoofHex: 0xd6cfc2,
        jointHex: 0x1e1b4b,
        limbHex: 0x312e81,
        hideHex: 0x27272a,
        bellyHex: 0x71717a,
        backHex: 0x18181b,
        snoutHex: 0x3f3f46,
        eyeHex: 0xfacc15,
        isClawed: true,
      });

      // Strigiform silver-ash facial feather disc + hooked golden-amber raptor beak + swept ear-plume horns
      g.ellipsoid(midX, 23.8, 35.5, 5.4, 4.6, 2.0, (ix, iy) =>
        Math.hypot(ix - midX, iy - 23.8) > 3.8 ? 0x312e81 : 0xa1a1aa,
      CHANNEL_PRIMARY);
      g.mirroredSet(Math.round(midX - 2.4), 24, 37, 0xfacc15, CHANNEL_EMISSIVE);
      g.mirroredSet(Math.round(midX - 1.6), 24, 37, 0x09090b, CHANNEL_KERATIN);

      // Hooked raptor beak curving downward
      g.sculptSpine(
        [
          { x: midX, y: 23.0, z: 36.8, rx: 1.8, ry: 1.8, rz: 1.5, color: 0xd97706 },
          { x: midX, y: 21.2, z: 39.8, rx: 1.1, ry: 1.4, rz: 1.3, color: 0xb45309 },
          { x: midX, y: 19.2, z: 40.4, rx: 0.6, ry: 0.9, rz: 0.8, color: 0x18181b },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );

      // Swept ear-tuft feather crests
      g.sculptMirroredSpine(
        [
          { x: midX - 3.6, y: 27.2, z: 34.8, rx: 1.3, color: 0x312e81 },
          { x: midX - 6.8, y: 31.8, z: 32.0, rx: 0.75, color: 0x7c3aed },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );

      // 1-voxel thin layered forelimb shadow-feather wing mantles!
      g.sculptMirroredMembrane(
        { x: 9.0, y: 21.5, z: 28.5 },
        { x: 2.2, y: 15.0, z: 19.5 },
        { x: 7.5, y: 9.5, z: 12.0 },
        { color: 0x312e81, edgeColor: 0x6d28d9, channel: CHANNEL_KERATIN, thickness: 1, steps: 20 }
      );
      g.sculptMirroredMembrane(
        { x: 8.5, y: 22.0, z: 26.0 },
        { x: 1.5, y: 18.5, z: 14.0 },
        { x: 7.0, y: 12.5, z: 9.5 },
        { color: 0x1e1b4b, edgeColor: 0x8b5cf6, channel: CHANNEL_PRIMARY, thickness: 1, steps: 18 }
      );
    },
  }),

  // 7. thunder_mane_lion — 雷鬃山狮
  Object.freeze({
    id: 'c6_mhe_thunder_mane_lion',
    monsterSlug: 'thunder_mane_lion',
    name: '雷鬃山狮',
    nameEn: 'Thunder-Mane Crag Lion',
    lore: '雷雨天活跃于高山孤峰，颈部金鬃蓄电炸立时扑咬带麻痹，泼水或冰伤可令雷鬃短路熄灭。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.052,
    gridDims: [38, 36, 48],
    exactBounds: { min: { x: -0.416, y: 0, z: -0.702 }, max: { x: 0.416, y: 1.144, z: 0.702 } },
    declaredPrimitives: 72,
    declaredVertices: 5408,
    declaredDrawCalls: 3,
    threatRank: 'A',
    habitatBiome: 'storm_granite_crags',
    breakableParts: ['storm_charged_mane', 'sabre_fangs', 'forked_tail_tuft'],
    weaknessDamageType: 'ice_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'ecology', 'feline', 'thunder_mane_lion', 'lightning_mane'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedQuadrupedChassis(g, {
        legX: 9,
        hindZ: 11,
        foreZ: 28,
        torsoY0: 10,
        torsoY1: 21,
        torsoZ0: 9,
        torsoZ1: 31,
        headY0: 19,
        headY1: 26,
        headLen: 9.5,
        headHalfW: 3.9,
        jawDrop: 1.5,
        footPadR: 2.0,
        hoofHex: 0xfef3c7,
        jointHex: 0x78350f,
        limbHex: 0xb45309,
        hideHex: 0xd97706,
        bellyHex: 0xfef3c7,
        backHex: 0x92400e,
        snoutHex: 0xf59e0b,
        eyeHex: 0x38bdf8,
        isClawed: true,
      });

      // Long curved ivory sabre canines protruding past lower jaw
      g.sculptMirroredSpine(
        [
          { x: midX - 2.4, y: 20.2, z: 38.8, rx: 0.85 },
          { x: midX - 2.3, y: 16.4, z: 39.4, rx: 0.55 },
        ],
        { color: 0xfafaf9, channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
      );

      // Voluminous storm-charged golden lion mane ruff + radiating cyan lightning-quill spikes
      g.ellipsoid(midX, 22.0, 30.2, 8.2, 7.6, 5.4, (_ix, iy) =>
        iy >= 26 ? 0xfde047 : iy <= 17 ? 0xb45309 : 0xfacc15,
      CHANNEL_KERATIN);

      for (const [qx, qy, qz, isGlow] of [
        [midX - 11.5, 25.5, 27.0, true],
        [midX - 10.5, 29.5, 28.5, false],
        [midX - 7.0, 33.2, 27.5, true],
        [midX - 3.0, 34.0, 26.5, false],
        [midX - 9.5, 19.5, 26.0, false],
      ]) {
        g.sculptMirroredSpine(
          [
            { x: midX - 4.5, y: 22.5, z: 30.0, rx: 1.6 },
            { x: qx, y: qy, z: qz, rx: 0.65 },
          ],
          {
            color: isGlow ? 0x38bdf8 : 0xfacc15,
            channel: isGlow ? CHANNEL_EMISSIVE : CHANNEL_KERATIN,
            stepsPerSeg: 6,
          }
        );
      }

      // S-curved feline whip tail ending in forked cyan-gold lightning bolt tuft
      g.sculptSpine(
        [
          { x: midX, y: 18.5, z: 9.0, rx: 1.5, color: 0xb45309 },
          { x: midX, y: 23.0, z: 4.5, rx: 1.2, color: 0xd97706 },
          { x: midX, y: 27.5, z: 2.2, rx: 1.4, color: 0xfacc15 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 0.5, y: 27.5, z: 2.2, rx: 1.1 },
          { x: midX - 3.6, y: 30.8, z: 1.0, rx: 0.6 },
        ],
        { color: 0x38bdf8, channel: CHANNEL_EMISSIVE, stepsPerSeg: 5 }
      );
    },
  }),

  // 8. magmacore_tortoise — 熔核铁龟
  Object.freeze({
    id: 'c6_mhe_magmacore_tortoise',
    monsterSlug: 'magmacore_tortoise',
    name: '熔核铁龟',
    nameEn: 'Magmacore Iron Tortoise',
    lore: '缓行于深层熔岩河岸啃食铁矿，甲缝喷涌热浪，待其缩壳蓄热后攻击背顶气孔可震露熔核。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.06,
    gridDims: [44, 30, 48],
    exactBounds: { min: { x: -0.72, y: 0, z: -0.87 }, max: { x: 0.72, y: 1.02, z: 0.87 } },
    declaredPrimitives: 62,
    declaredVertices: 6608,
    declaredDrawCalls: 3,
    threatRank: 'A',
    habitatBiome: 'magma_crucible_shore',
    breakableParts: ['dorsal_magma_chimney', 'ironclad_front_plates'],
    weaknessDamageType: 'water_ice_bludgeoning',
    primaryStratumIndex: 6,
    dietCategory: 'lithovore',
    trophicTier: 4,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'chelonian', 'magmacore_tortoise', 'molten_shell'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 4 armored elephantine pillar limbs with bent knees & 3 blunt iron claws at y = 0
      for (const lz of [12, 30]) {
        g.sculptMirroredArticulatedLimb({
          hip: { x: 10.5, y: 8.5, z: lz, rx: 3.2, ry: 3.2, rz: 3.0 },
          knee: { x: 6.2, y: 5.5, z: lz + 0.4, rx: 2.6, ry: 2.4, rz: 2.5 },
          ankle: { x: 5.6, y: 1.8, z: lz + 0.8, rx: 2.4, ry: 1.8, rz: 2.4 },
          footX: 5.6,
          footZ: lz + 1.0,
          upperHex: 0x3f3f46,
          lowerHex: 0x27272a,
          footOpts: {
            padR: 2.4,
            padHex: 0x18181b,
            clawHex: 0xa1a1aa,
            toeOffsets: [-1.6, 0, 1.6],
            clawLen: 2.4,
            dewclaw: false,
          },
        });
      }

      // Heavy iron plastron & multi-tiered polygonal black-iron carapace dome with glowing magma seams
      g.ellipsoid(midX, 11.2, 21.5, 14.5, 7.6, 15.2, (ix, iy, iz) => {
        if (iy <= 6) return 0x52525b;
        const seamX = Math.abs(ix - midX) <= 1.1 && iy >= 12;
        const seamZ = Math.abs(iz - 21.5) <= 1.1 && iy >= 12;
        if (seamX || seamZ) return 0xea580c;
        return iy >= 15 ? 0x27272a : 0x18181b;
      }, CHANNEL_KERATIN);

      // Marginal flared carapace rim scutes
      for (const rz of [10, 16, 22, 28, 33]) {
        g.sculptMirroredSpine(
          [
            { x: 9.0, y: 8.8, z: rz, rx: 1.8, color: 0x27272a },
            { x: 5.2, y: 7.8, z: rz - 0.8, rx: 0.9, color: 0x71717a },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 4 }
        );
      }

      // Dorsal volcanic caldera chimney crowning carapace with exposed incandescent magma core!
      g.ellipsoid(midX, 20.2, 21.5, 5.6, 4.2, 5.6, 0x18181b, CHANNEL_KERATIN);
      g.ellipsoid(midX, 22.8, 21.5, 3.6, 2.8, 3.6, (_ix, iy) => (iy >= 24 ? 0xfef08a : 0xf97316), CHANNEL_EMISSIVE);
      // Glowing lava channels down the shell
      g.sculptSpine(
        [
          { x: midX, y: 19.2, z: 11.0, rx: 1.2 },
          { x: midX, y: 20.5, z: 21.5, rx: 1.6 },
          { x: midX, y: 19.2, z: 32.0, rx: 1.2 },
        ],
        { color: 0xf97316, channel: CHANNEL_EMISSIVE, stepsPerSeg: 8 }
      );

      // Armored snapping alligator-tortoise head (+Z) & spiked ankylosaurid tail (-Z)
      g.sculptTaperedBeastSkull({
        cx: midX,
        y: 8.8,
        zBack: 35.0,
        length: 10.0,
        halfW: 3.8,
        height: 4.2,
        skullHex: 0x27272a,
        snoutHex: 0x3f3f46,
        jawHex: 0x18181b,
        fangHex: 0xd4d4d8,
        eyeHex: 0xf97316,
        jawDrop: 1.0,
      });
      g.sculptSpine(
        [
          { x: midX, y: 7.8, z: 7.5, rx: 2.6, color: 0x27272a },
          { x: midX, y: 6.5, z: 2.0, rx: 1.4, color: 0x18181b },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );
    },
  }),

  // 9. thorn_sand_scorpion — 棘尾沙蝎
  Object.freeze({
    id: 'c6_mhe_thorn_sand_scorpion',
    monsterSlug: 'thorn_sand_scorpion',
    name: '棘尾沙蝎',
    nameEn: 'Thorntail Dune Scorpion',
    lore: '白昼埋身滚烫沙丘仅露双钳，感受脚步震动便甩尾毒刺突袭，斩断尾节即可废除剧毒连击。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.052,
    gridDims: [44, 38, 48],
    exactBounds: { min: { x: -0.676, y: 0, z: -0.754 }, max: { x: 0.676, y: 1.248, z: 0.754 } },
    declaredPrimitives: 27,
    declaredVertices: 5880,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'shifting_ochre_erg',
    breakableParts: ['venom_telson_stinger', 'twin_pedipalp_pincers'],
    weaknessDamageType: 'slashing_ice',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'arachnid', 'thorn_sand_scorpion', 'venom_tail'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 8 jointed desert chitin walking legs grounded at y = 0
      for (const [lz, zSkew] of [[12, -2.0], [17, -0.8], [22, 0.8], [27, 2.0]]) {
        g.sculptMirroredSpine(
          [
            { x: 14.5, y: 6.0, z: lz, rx: 1.4, color: 0x92400e },
            { x: 7.5, y: 8.6, z: lz + zSkew * 0.5, rx: 1.2, color: 0xd97706 },
            { x: 3.2, y: 3.6, z: lz + zSkew, rx: 0.95, color: 0x78350f },
            { x: 2.2, y: 0.3, z: lz + zSkew * 1.1, rx: 0.7, color: 0x292524 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
        );
        g.mirroredSet(2, 0, Math.round(lz + zSkew * 1.1), 0x1c1917, CHANNEL_KERATIN);
      }

      // Segmented ochre-amber mesosoma carapace with overlapping tergite bands
      g.sculptSpine(
        [
          { x: midX, y: 7.2, z: 10.0, rx: 5.2, ry: 3.2, rz: 2.8 },
          { x: midX, y: 7.8, z: 20.0, rx: 6.8, ry: 3.8, rz: 4.5 },
          { x: midX, y: 7.6, z: 30.5, rx: 5.8, ry: 3.4, rz: 3.4 },
        ],
        {
          channel: CHANNEL_PRIMARY,
          stepsPerSeg: 10,
          colorFn: (_t, _x, y, z) => (y <= 5.5 ? 0xfde68a : Math.round(z) % 4 === 0 ? 0x78350f : 0xd97706),
        }
      );

      // Median & lateral arachnid eyes + chelicerae
      g.mirroredSet(Math.round(midX - 1.2), 11, 31, 0xa855f7, CHANNEL_EMISSIVE);
      g.mirroredSet(Math.round(midX - 3.5), 9, 33, 0xa855f7, CHANNEL_EMISSIVE);
      g.mirroredSet(Math.round(midX - 3.5), 9, 32, 0x18181b, CHANNEL_KERATIN);

      // Twin articulated pedipalp arms & toothed desert pincers (+Z)
      g.sculptMirroredSpine(
        [
          { x: midX - 5.2, y: 7.4, z: 31.0, rx: 1.8, color: 0xb45309 },
          { x: 8.5, y: 8.0, z: 36.5, rx: 2.0, color: 0xd97706 },
          { x: 10.2, y: 8.2, z: 42.5, rx: 2.8, ry: 2.2, rz: 3.0, color: 0x78350f },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
      );
      // Inner & outer pincer fingers
      g.sculptMirroredSpine(
        [
          { x: 8.8, y: 8.4, z: 43.5, rx: 1.2, color: 0x92400e },
          { x: 10.5, y: 8.0, z: 46.8, rx: 0.65, color: 0x1c1917 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
      );
      g.sculptMirroredSpine(
        [
          { x: 12.2, y: 8.2, z: 43.2, rx: 1.1, color: 0x92400e },
          { x: 11.5, y: 8.0, z: 46.5, rx: 0.65, color: 0xfef3c7 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
      );

      // Towering S-arched thorny metasoma scorpion tail curving overhead (z = 10 -> 3 -> 24)!
      g.sculptSpine(
        [
          { x: midX, y: 9.2, z: 10.0, rx: 2.8, color: 0x92400e },
          { x: midX, y: 16.5, z: 4.5, rx: 2.4, color: 0xb45309 },
          { x: midX, y: 26.5, z: 5.8, rx: 2.2, color: 0x92400e },
          { x: midX, y: 33.2, z: 13.5, rx: 2.0, color: 0x78350f },
          { x: midX, y: 34.0, z: 22.0, rx: 2.5, color: 0x581c87 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
      );
      // Swollen glowing violet telson venom bulb & hooked obsidian aculeus needle
      g.ellipsoid(midX, 32.5, 24.5, 3.0, 2.6, 3.2, 0xa855f7, CHANNEL_EMISSIVE);
      g.sculptSpine(
        [
          { x: midX, y: 31.2, z: 26.5, rx: 1.3, color: 0x18181b },
          { x: midX, y: 27.5, z: 28.0, rx: 0.65, color: 0xe879f9 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );
    },
  }),

  // 10. mist_scythe_mantis — 雾镰螳螂
  Object.freeze({
    id: 'c6_mhe_mist_scythe_mantis',
    monsterSlug: 'mist_scythe_mantis',
    name: '雾镰螳螂',
    nameEn: 'Mist-Scythe Bog Mantis',
    lore: '借浓雾伪装成枯枝潜伏沼林，双前镰挥砍快若残影，火炬驱散湿雾后瞄准胸颈细轴最易断镰。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.054,
    gridDims: [40, 42, 48],
    exactBounds: { min: { x: -0.621, y: 0, z: -0.756 }, max: { x: 0.621, y: 1.404, z: 0.756 } },
    declaredPrimitives: 22,
    declaredVertices: 5476,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'mistfen_cypress_bog',
    breakableParts: ['raptorial_fore_scythes', 'mist_wing_elytra'],
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 1,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'ecology', 'insect', 'mist_scythe_mantis', 'raptorial_scythe'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 4 wide-stance multi-jointed cursorial walking legs grounded at y = 0
      for (const [lz, zOff] of [[12, -3.5], [23, 1.5]]) {
        g.sculptMirroredSpine(
          [
            { x: midX - 3.2, y: 11.5, z: lz, rx: 1.5, color: 0x166534 },
            { x: 6.0, y: 14.2, z: lz + zOff * 0.5, rx: 1.25, color: 0x15803d },
            { x: 2.8, y: 5.5, z: lz + zOff, rx: 1.0, color: 0x14532d },
            { x: 2.2, y: 0.3, z: lz + zOff * 1.1, rx: 0.75, color: 0x052e16 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
        );
        g.mirroredSet(2, 0, Math.round(lz + zOff * 1.1), 0x052e16, CHANNEL_KERATIN);
      }

      // Leaf-shaped segmented abdomen + 1-voxel thin flared mist-jade wing elytra!
      g.sculptSpine(
        [
          { x: midX, y: 12.2, z: 4.5, rx: 2.2, ry: 1.8, rz: 2.2, color: 0x14532d },
          { x: midX, y: 13.0, z: 14.5, rx: 5.2, ry: 3.4, rz: 4.2, color: 0x15803d },
          { x: midX, y: 12.5, z: 25.5, rx: 3.4, ry: 2.8, rz: 3.0, color: 0x166534 },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 9 }
      );
      g.sculptMirroredMembrane(
        { x: midX - 1.5, y: 15.2, z: 25.0 },
        { x: 6.5, y: 18.8, z: 11.0 },
        { x: midX - 1.0, y: 14.2, z: 2.5 },
        { color: 0x86efac, edgeColor: 0x22c55e, channel: CHANNEL_KERATIN, thickness: 1, steps: 20 }
      );

      // Tall slender armored prothorax stalk + triangular mantis head & bulging compound eyes
      g.sculptSpine(
        [
          { x: midX, y: 13.2, z: 26.0, rx: 2.6, color: 0x166534 },
          { x: midX, y: 23.5, z: 29.0, rx: 2.0, color: 0x15803d },
          { x: midX, y: 33.5, z: 32.0, rx: 2.3, color: 0x22c55e },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 9 }
      );
      g.ellipsoid(midX, 35.8, 34.5, 4.4, 3.2, 2.6, 0x22c55e, CHANNEL_PRIMARY);
      g.mirroredEllipsoid(midX - 4.4, 36.6, 35.0, 1.6, 2.0, 1.6, 0xfef08a, CHANNEL_EMISSIVE);
      g.mirroredSet(Math.round(midX - 5.4), 37, 36, 0x14532d, CHANNEL_KERATIN);

      // Swept antennae
      g.sculptMirroredSpine(
        [
          { x: midX - 1.6, y: 38.0, z: 36.0, rx: 0.7 },
          { x: midX - 4.8, y: 40.8, z: 41.0, rx: 0.5 },
        ],
        { color: 0x86efac, channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );

      // Twin folded raptorial forelimbs with broad curved serrated emerald scythe blades & white bone teeth
      g.sculptMirroredSpine(
        [
          { x: midX - 2.4, y: 30.5, z: 31.2, rx: 1.6, color: 0x15803d },
          { x: midX - 6.8, y: 24.5, z: 35.5, rx: 1.8, color: 0x16a34a },
          { x: midX - 6.0, y: 29.2, z: 42.0, rx: 1.7, color: 0x22c55e },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 7 }
      );
      g.sculptMirroredMembrane(
        { x: midX - 6.0, y: 29.5, z: 42.2 },
        { x: midX - 5.8, y: 20.5, z: 45.8 },
        { x: midX - 5.8, y: 15.0, z: 38.5 },
        { color: 0x4ade80, edgeColor: 0xfafaf9, channel: CHANNEL_KERATIN, thickness: 1, steps: 16 }
      );
    },
  }),

  // 11. gale_crest_hawk — 青羽岚鹰
  Object.freeze({
    id: 'c6_mhe_gale_crest_hawk',
    monsterSlug: 'gale_crest_hawk',
    name: '青羽岚鹰',
    nameEn: 'Galecrest Azure Hawk',
    lore: '借峡谷上升气流盘旋俯冲，青色冠羽能割裂风压，投掷捕网或射击尾羽根部可封锁其滑翔。',
    category: 'creature',
    rigCategory: 'avian',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [52, 36, 48],
    exactBounds: { min: { x: -0.924, y: 0, z: -0.756 }, max: { x: 0.924, y: 1.176, z: 0.756 } },
    declaredPrimitives: 60,
    declaredVertices: 6524,
    declaredDrawCalls: 3,
    threatRank: 'C',
    habitatBiome: 'windswept_canyon_spires',
    breakableParts: ['azure_aero_crest', 'primary_wind_pinions', 'rudder_tail_fan'],
    weaknessDamageType: 'piercing_thunder',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'avian', 'gale_crest_hawk', 'aerial_predator'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedWingedBiped(g, {
        chestZ: 22,
        headLen: 8.5,
        clawHex: 0x1c1917,
        limbHex: 0xf59e0b,
        hideHex: 0x0f766e,
        bellyHex: 0xf1f5f9,
        backHex: 0x115e59,
        beakHex: 0xfacc15,
        sparHex: 0x0d9488,
        membraneHex: 0x2dd4bf,
        membraneChannel: CHANNEL_KERATIN,
        eyeHex: 0xfef08a,
      });

      // Hooked golden raptor upper beak tip
      g.sculptSpine(
        [
          { x: midX, y: 24.4, z: 39.2, rx: 1.2, color: 0xfacc15 },
          { x: midX, y: 22.2, z: 41.2, rx: 0.6, color: 0x18181b },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
      );

      // Swept triple aero-crest crown plumes
      g.sculptSpine(
        [
          { x: midX, y: 26.8, z: 34.0, rx: 1.2 },
          { x: midX, y: 31.8, z: 27.5, rx: 0.7 },
        ],
        { color: 0x5eead4, channel: CHANNEL_EMISSIVE, stepsPerSeg: 7 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 2.0, y: 26.0, z: 33.5, rx: 1.0 },
          { x: midX - 4.2, y: 29.8, z: 28.0, rx: 0.6 },
        ],
        { color: 0x2dd4bf, channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );

      // Broad 1-voxel thin fanned wind-rudder tail feathers (-Z)
      g.sculptMirroredMembrane(
        { x: midX, y: 11.5, z: 16.5 },
        { x: midX - 8.5, y: 9.2, z: 3.0 },
        { x: midX, y: 9.5, z: 1.8 },
        { color: 0x0f766e, edgeColor: 0x5eead4, channel: CHANNEL_KERATIN, thickness: 1, steps: 16 }
      );
    },
  }),

  // 12. obsidian_boar — 黑曜野猪
  Object.freeze({
    id: 'c6_mhe_obsidian_boar',
    monsterSlug: 'obsidian_boar',
    name: '黑曜野猪',
    nameEn: 'Obsidian Tusk Boar',
    lore: '喜在火山泥潭打滚裹满矿渣，低头直线猛冲难以急停，引诱其撞击岩壁便会卡住獠牙眩晕。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.052,
    gridDims: [36, 32, 48],
    exactBounds: { min: { x: -0.39, y: 0, z: -0.676 }, max: { x: 0.39, y: 1.04, z: 0.676 } },
    declaredPrimitives: 70,
    declaredVertices: 5848,
    declaredDrawCalls: 3,
    threatRank: 'C',
    habitatBiome: 'ash_mud_foothills',
    breakableParts: ['volcanic_ivory_tusks', 'obsidian_razorback_ridge'],
    weaknessDamageType: 'water_bludgeoning',
    primaryStratumIndex: 1,
    dietCategory: 'omnivore',
    trophicTier: 2,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'boar', 'obsidian_boar', 'charger'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedQuadrupedChassis(g, {
        legX: 8,
        hindZ: 11,
        foreZ: 28,
        torsoY0: 8,
        torsoY1: 22,
        torsoZ0: 9,
        torsoZ1: 32,
        headY0: 10,
        headY1: 18,
        headLen: 11.0,
        headHalfW: 4.2,
        jawDrop: 0.8,
        footPadR: 1.9,
        hoofHex: 0x09090b,
        jointHex: 0x27272a,
        limbHex: 0x3f2e21,
        hideHex: 0x292524,
        bellyHex: 0x44403c,
        backHex: 0x18181b,
        snoutHex: 0x57534e,
        eyeHex: 0xef4444,
        isClawed: false,
      });

      // Towering muscular razorback shoulder hump + bristling glossy obsidian crystal shards
      g.ellipsoid(midX, 21.5, 25.5, 6.6, 4.2, 8.2, 0x18181b, CHANNEL_PRIMARY);
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 13,
        zEnd: 32,
        step: 3,
        yBaseFn: (_z, t) => 20.5 + Math.sin(t * Math.PI) * 3.8,
        maxHeight: 5.4,
        baseRadius: 1.9,
        lateralOffset: 1.4,
        flankOffset: 4.8,
        tiltZ: -2.0,
        baseHex: 0x09090b,
        midHex: 0x312e81,
        tipHex: 0x818cf8,
        channel: CHANNEL_KERATIN,
      });

      // Flat rooting boar snout disc, swept ears, short tail & massive upward-curving ivory tusks
      g.ellipsoid(midX, 12.8, 43.8, 2.6, 2.2, 1.2, 0x78716c, CHANNEL_PRIMARY);
      g.mirroredSet(Math.round(midX - 1.0), 13, 45, 0x18181b, CHANNEL_KERATIN);
      g.sculptMirroredSpine(
        [
          { x: midX - 3.6, y: 11.5, z: 39.0, rx: 1.6, color: 0xd6d3d1 },
          { x: midX - 6.6, y: 14.5, z: 42.5, rx: 1.2, color: 0xf5f5f4 },
          { x: midX - 5.8, y: 19.5, z: 43.8, rx: 0.7, color: 0xfafaf9 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
      );
      g.sculptSpine(
        [
          { x: midX, y: 16.5, z: 9.0, rx: 1.2 },
          { x: midX, y: 14.0, z: 5.0, rx: 0.8 },
        ],
        { color: 0x292524, channel: CHANNEL_PRIMARY, stepsPerSeg: 5 }
      );
    },
  }),

  // 13. silversilk_spider — 银丝洞蛛
  Object.freeze({
    id: 'c6_mhe_silversilk_spider',
    monsterSlug: 'silversilk_spider',
    name: '银丝洞蛛',
    nameEn: 'Silversilk Cavern Spider',
    lore: '倒悬于钟乳暗洞顶织设韧丝陷阱，腹末纺器怕火烧，点燃蛛网后坠地翻仰时腹囊毫无防备。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.054,
    gridDims: [46, 28, 44],
    exactBounds: { min: { x: -0.729, y: 0, z: -0.675 }, max: { x: 0.729, y: 0.756, z: 0.675 } },
    declaredPrimitives: 18,
    declaredVertices: 7868,
    declaredDrawCalls: 3,
    threatRank: 'C',
    habitatBiome: 'karst_stalactite_cavern',
    breakableParts: ['silversilk_spinneret_sac', 'venom_chelicerae'],
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 2,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'arachnid', 'silversilk_spider', 'silk_weaver'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 8 high-arched 3-segment spider legs radiating from cephalothorax to y = 0
      for (const [lz, zSpread, archY] of [
        [21, -7.5, 18.5],
        [24, -2.5, 20.0],
        [27, 2.8, 19.5],
        [30, 8.0, 18.0],
      ]) {
        g.sculptMirroredSpine(
          [
            { x: midX - 4.8, y: 9.8, z: lz, rx: 1.4, color: 0x334155 },
            { x: 9.0, y: archY, z: lz + zSpread * 0.55, rx: 1.25, color: 0x64748b },
            { x: 3.4, y: 8.5, z: lz + zSpread * 0.9, rx: 1.0, color: 0x475569 },
            { x: 2.0, y: 0.3, z: lz + zSpread, rx: 0.75, color: 0xe2e8f0 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
        );
        g.mirroredSet(2, 0, Math.round(lz + zSpread), 0x0f172a, CHANNEL_KERATIN);
      }

      // Armored dark-slate cephalothorax, cluster of 6 glowing cyan eyes & curved venom chelicerae (+Z)
      g.ellipsoid(midX, 10.2, 26.5, 6.2, 4.2, 6.2, 0x1e293b, CHANNEL_PRIMARY);
      for (const [ex, ey] of [[midX - 1.5, 12], [midX - 3.2, 12], [midX - 2.4, 13]]) {
        g.mirroredSet(Math.round(ex), ey, 32, 0x38bdf8, CHANNEL_EMISSIVE);
      }
      g.sculptMirroredSpine(
        [
          { x: midX - 2.4, y: 9.6, z: 32.2, rx: 1.5, color: 0x334155 },
          { x: midX - 2.8, y: 6.4, z: 35.8, rx: 1.1, color: 0xe2e8f0 },
          { x: midX - 1.6, y: 4.5, z: 35.2, rx: 0.6, color: 0x38bdf8 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
      );

      // Narrow pedicel waist + bulbous silver-chevroned abdomen & glowing silk spinnerets (-Z)
      g.ellipsoid(midX, 9.8, 20.0, 3.0, 2.6, 2.4, 0x334155, CHANNEL_PRIMARY);
      g.ellipsoid(midX, 13.2, 11.5, 9.2, 7.2, 9.5, (_ix, iy, iz) => {
        if (iy <= 8) return 0x334155;
        return Math.abs(iz - 11) % 4 === 0 ? 0xf8fafc : 0x475569;
      }, CHANNEL_PRIMARY);
      g.sculptMirroredSpine(
        [
          { x: midX - 1.8, y: 10.5, z: 3.2, rx: 1.3, color: 0xcbd5e1 },
          { x: midX - 1.2, y: 9.2, z: 1.0, rx: 0.8, color: 0xe0f2fe },
        ],
        { channel: CHANNEL_EMISSIVE, stepsPerSeg: 4 }
      );
    },
  }),

  // 14. mossback_bear — 苔背岩熊
  Object.freeze({
    id: 'c6_mhe_mossback_bear',
    monsterSlug: 'mossback_bear',
    name: '苔背岩熊',
    nameEn: 'Mossback Boulder Bear',
    lore: '常在溪谷瀑布下拍水捕鱼，厚重岩苔背甲抗劈砍，直立咆哮时集中火力打击咽喉白毛可击倒。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [40, 34, 46],
    exactBounds: { min: { x: -0.532, y: 0, z: -0.7 }, max: { x: 0.532, y: 1.008, z: 0.7 } },
    declaredPrimitives: 72,
    declaredVertices: 6536,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'waterfall_boulder_gorge',
    breakableParts: ['stone_callused_forepaws', 'moss_granite_backplate'],
    weaknessDamageType: 'fire_piercing',
    primaryStratumIndex: 1,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'ursine', 'mossback_bear', 'heavy_forepaw'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedQuadrupedChassis(g, {
        legX: 7,
        hindZ: 11,
        foreZ: 28,
        torsoY0: 9,
        torsoY1: 23,
        torsoZ0: 8,
        torsoZ1: 32,
        headY0: 16,
        headY1: 24,
        headLen: 9.5,
        headHalfW: 4.4,
        jawDrop: 1.3,
        footPadR: 2.6,
        hoofHex: 0xd6cfc2,
        jointHex: 0x3f2615,
        limbHex: 0x4a2f1d,
        hideHex: 0x5c3a21,
        bellyHex: 0x3b2313,
        backHex: 0x452713,
        snoutHex: 0xa67c58,
        eyeHex: 0xfbbf24,
        isClawed: true,
      });

      // Massive stone-callused gauntlet slabs on outer forearms
      g.mirroredEllipsoid(7.5, 8.5, 29.0, 2.8, 4.8, 3.2, 0x57534e, CHANNEL_KERATIN);

      // Vulnerable white crescent throat blaze
      g.ellipsoid(midX, 13.5, 32.8, 4.2, 2.6, 1.8, 0xfafaf9, CHANNEL_PRIMARY);

      // Craggy granite boulders & lush layered emerald moss cushions across humped shoulders & back
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 12,
        zEnd: 30,
        step: 4,
        yBase: 22.2,
        maxHeight: 5.6,
        baseRadius: 3.2,
        lateralOffset: 2.2,
        flankOffset: 6.0,
        tiltZ: -1.2,
        baseHex: 0x57534e,
        midHex: 0x78716c,
        tipHex: 0x15803d,
        channel: CHANNEL_KERATIN,
      });
      g.ellipsoid(midX, 25.0, 22.0, 7.2, 2.2, 8.5, (ix, _iy, iz) =>
        (ix + iz) % 3 === 0 ? 0x22c55e : 0x15803d,
      CHANNEL_PRIMARY);

      // Rounded ursine ears
      g.mirroredEllipsoid(midX - 4.0, 25.2, 34.5, 1.6, 1.8, 1.2, 0x4a2f1d, CHANNEL_PRIMARY);
    },
  }),

  // 15. venomcrest_salamander — 毒冠火蜥
  Object.freeze({
    id: 'c6_mhe_venomcrest_salamander',
    monsterSlug: 'venomcrest_salamander',
    name: '毒冠火蜥',
    nameEn: 'Venomcrest Ember Salamander',
    lore: '穿梭于硫磺毒沼浅滩，受惊时颈侧紫红毒褶张开喷溅酸液，优先击破喉下鼓胀毒囊可绝后患。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.052,
    gridDims: [40, 28, 54],
    exactBounds: { min: { x: -0.598, y: 0, z: -0.858 }, max: { x: 0.598, y: 0.728, z: 0.858 } },
    declaredPrimitives: 75,
    declaredVertices: 5540,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'sulfur_fumarole_fen',
    breakableParts: ['flared_poison_hood', 'gular_venom_sac'],
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 4,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'amphibian', 'venomcrest_salamander', 'poison_gland'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedSaurianChassis(g, {
        hindZ: 18,
        foreZ: 34,
        torsoZ0: 16,
        torsoZ1: 37,
        pelvisY: 7.8,
        pelvisRx: 4.8,
        pelvisRy: 3.8,
        bellyCenterY: 7.8,
        ribRx: 6.2,
        ribRy: 4.2,
        shoulderY: 8.4,
        shoulderRx: 5.5,
        shoulderRy: 4.0,
        neckY: 10.2,
        neckRx: 4.2,
        neckRy: 3.4,
        bellyYMax: 5.8,
        backYMin: 10.6,
        headY: 10.5,
        headLen: 11.5,
        headHalfW: 4.4,
        headH: 4.0,
        jawDrop: 1.3,
        clawHex: 0xf97316,
        limbHex: 0x3b0764,
        hideHex: 0x4c1d95,
        bellyHex: 0xc084fc,
        backHex: 0x1e1b4b,
        eyeHex: 0xfacc15,
      });

      // Distended glowing magenta gular venom sac bulging beneath throat!
      g.ellipsoid(midX, 6.2, 41.5, 4.4, 2.8, 4.2, (_ix, iy) =>
        iy <= 5 ? 0xf0abfc : 0xd946ef,
      CHANNEL_EMISSIVE);

      // Flared 1-voxel thin ribbed violet-crimson poison neck-frill hoods!
      g.sculptMirroredMembrane(
        { x: midX - 3.2, y: 13.5, z: 40.5 },
        { x: 2.0, y: 22.0, z: 36.5 },
        { x: 3.2, y: 8.5, z: 35.8 },
        { color: 0xc026d3, edgeColor: 0xf97316, channel: CHANNEL_KERATIN, thickness: 1, steps: 18 }
      );
      // Cartilage frill ribs
      g.sculptMirroredSpine(
        [
          { x: midX - 3.5, y: 11.8, z: 39.5, rx: 0.9 },
          { x: 2.4, y: 16.5, z: 36.2, rx: 0.55 },
        ],
        { color: 0xf97316, channel: CHANNEL_EMISSIVE, stepsPerSeg: 6 }
      );

      // Glowing aposematic ember dorsal crest & sinuous laterally-finned whip tail (z = 1..16)
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 17,
        zEnd: 36,
        step: 4,
        yBase: 11.2,
        maxHeight: 3.6,
        baseRadius: 1.4,
        lateralOffset: 0.8,
        flankScutes: false,
        tiltZ: -1.5,
        baseHex: 0xf97316,
        tipHex: 0xfef08a,
        channel: CHANNEL_EMISSIVE,
      });
      g.sculptSpine(
        [
          { x: midX, y: 7.4, z: 16.0, rx: 3.6, ry: 3.0, rz: 2.2 },
          { x: midX - 2.4, y: 5.5, z: 9.5, rx: 2.2, ry: 2.4, rz: 2.0 },
          { x: midX + 2.2, y: 3.8, z: 2.5, rx: 1.1, ry: 1.8, rz: 1.6 },
        ],
        { color: 0x4c1d95, channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
      );
      g.sculptThinMembrane(
        { x: midX, y: 9.5, z: 14.0 },
        { x: midX - 2.4, y: 10.5, z: 8.5 },
        { x: midX + 2.2, y: 6.8, z: 2.0 },
        { color: 0xd946ef, edgeColor: 0xf97316, matKey: CHANNEL_KERATIN, thickness: 1, steps: 14 }
      );
    },
  }),

  // 16. goldhorn_sandwyrm — 金角沙蛟
  Object.freeze({
    id: 'c6_mhe_goldhorn_sandwyrm',
    monsterSlug: 'goldhorn_sandwyrm',
    name: '金角沙蛟',
    nameEn: 'Goldhorn Dune Sandwyrm',
    lore: '贴着流沙层高速游弋冲撞商队，螺旋金角能导引地脉震波，趁其破沙跃起时投掷音爆最奏效。',
    category: 'creature',
    rigCategory: 'serpentine',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.062,
    gridDims: [40, 36, 54],
    exactBounds: { min: { x: -0.558, y: 0, z: -0.992 }, max: { x: 0.558, y: 1.426, z: 0.992 } },
    declaredPrimitives: 26,
    declaredVertices: 5152,
    declaredDrawCalls: 3,
    threatRank: 'A',
    habitatBiome: 'quicksand_dune_sea',
    breakableParts: ['spiraled_gold_horns', 'sand_plow_cheek_fins'],
    weaknessDamageType: 'ice_sonic_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'sandwyrm', 'goldhorn_sandwyrm', 'burrower'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // Grounded S-wave serpentine leviathan coils (resting at y = 0..6) rearing into towering draconic neck!
      g.sculptSpine(
        [
          { x: midX + 3.0, y: 2.2, z: 3.5, rx: 1.8, ry: 1.8, rz: 2.0 },
          { x: 9.5, y: 3.4, z: 12.5, rx: 3.8, ry: 3.4, rz: 3.6 },
          { x: 30.0, y: 3.8, z: 24.0, rx: 4.5, ry: 3.8, rz: 4.0 },
          { x: 12.5, y: 5.5, z: 34.5, rx: 4.6, ry: 4.2, rz: 3.8 },
          { x: midX, y: 14.5, z: 39.5, rx: 4.2, ry: 4.0, rz: 3.4 },
          { x: midX, y: 23.5, z: 41.5, rx: 3.6, ry: 3.5, rz: 3.0 },
        ],
        {
          channel: CHANNEL_PRIMARY,
          stepsPerSeg: 12,
          colorFn: (_t, _x, y) => {
            if (y <= 2.2) return 0xfde68a;
            if (y >= 20) return 0x78350f;
            return 0xb45309;
          },
        }
      );

      // Dorsal desert-ridge fin plates along serpentine coils
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 35,
        zEnd: 41,
        step: 2,
        yBaseFn: (_z, t) => 12.0 + t * 11.0,
        maxHeight: 3.5,
        baseRadius: 1.4,
        lateralOffset: 0.5,
        flankScutes: false,
        tiltZ: -1.8,
        baseHex: 0x78350f,
        tipHex: 0xfacc15,
        channel: CHANNEL_KERATIN,
      });

      // Sand-plowing draconic skull, 1-voxel thin flared cheek fins & twin spiraled golden horns
      g.sculptTaperedBeastSkull({
        cx: midX,
        y: 23.0,
        zBack: 41.0,
        length: 10.5,
        halfW: 3.8,
        height: 4.2,
        skullHex: 0x92400e,
        snoutHex: 0xd97706,
        jawHex: 0xfde68a,
        fangHex: 0xfafaf9,
        eyeHex: 0x38bdf8,
        jawDrop: 1.3,
      });

      g.sculptMirroredMembrane(
        { x: midX - 3.2, y: 25.0, z: 44.0 },
        { x: midX - 9.5, y: 23.5, z: 39.5 },
        { x: midX - 4.0, y: 20.0, z: 41.0 },
        { color: 0xf59e0b, edgeColor: 0xfef08a, channel: CHANNEL_KERATIN, thickness: 1, steps: 12 }
      );

      // Long forward-swept spiraled burnished-gold horns
      g.sculptMirroredSpine(
        [
          { x: midX - 2.4, y: 26.5, z: 43.5, rx: 1.5, color: 0xd97706 },
          { x: midX - 5.2, y: 30.8, z: 46.5, rx: 1.15, color: 0xfacc15 },
          { x: midX - 4.0, y: 34.5, z: 51.2, rx: 0.65, color: 0xfef08a },
        ],
        { channel: CHANNEL_EMISSIVE, stepsPerSeg: 8 }
      );
    },
  }),

  // 17. abyss_lantern_shark — 深海灯鲛 (tag 'abyssal_shark' ensures creature craft bucket!)
  Object.freeze({
    id: 'c6_mhe_abyss_lantern_shark',
    monsterSlug: 'abyss_lantern_shark',
    name: '深海灯鲛',
    nameEn: 'Abyssal Lantern Shark',
    lore: '游猎于幽暗海底裂谷与暗河深潭，额前荧球晃动诱敌入吻，击碎发光钓竿即可令其乱咬失准。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.06,
    gridDims: [44, 34, 54],
    exactBounds: { min: { x: -0.78, y: 0, z: -1.02 }, max: { x: 0.78, y: 0.96, z: 1.02 } },
    declaredPrimitives: 21,
    declaredVertices: 3792,
    declaredDrawCalls: 3,
    threatRank: 'A',
    habitatBiome: 'subterranean_abyss_trench',
    breakableParts: ['bioluminescent_esca_lure', 'serrated_dorsal_fin'],
    weaknessDamageType: 'thunder_piercing',
    primaryStratumIndex: 5,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'abyssal_shark', 'abyss_lantern_shark', 'bioluminescent'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // Sleek fusiform shark fuselage tapering smoothly into caudal peduncle (resting on ventral keel & pectoral fins)
      g.sculptSpine(
        [
          { x: midX, y: 8.5, z: 7.0, rx: 1.8, ry: 2.2, rz: 2.2 },
          { x: midX, y: 8.0, z: 16.5, rx: 4.5, ry: 4.4, rz: 4.0 },
          { x: midX, y: 7.8, z: 28.0, rx: 6.4, ry: 5.8, rz: 5.0 },
          { x: midX, y: 8.4, z: 38.5, rx: 5.6, ry: 5.0, rz: 4.0 },
        ],
        {
          channel: CHANNEL_PRIMARY,
          stepsPerSeg: 11,
          colorFn: (_t, x, y, z) => {
            if (y <= 4.2) return 0xcbd5e1;
            if (Math.abs(x - midX) >= 5.2 && z >= 31 && z <= 36 && Math.round(z) % 2 === 0) return 0x020617; // gill slits
            return y >= 11.0 ? 0x0f172a : 0x1e293b;
          },
        }
      );

      // Swept reef-skimming 1-voxel thin pectoral fins touching y = 0..2 + pelvic fins
      g.sculptMirroredMembrane(
        { x: midX - 5.2, y: 5.5, z: 33.5 },
        { x: 2.0, y: 0.5, z: 24.5 },
        { x: midX - 4.8, y: 4.2, z: 23.0 },
        { color: 0x1e293b, edgeColor: 0x38bdf8, channel: CHANNEL_KERATIN, thickness: 1, steps: 18 }
      );
      g.mirroredBox(2, 0, 24, 5, 1, 26, 0x0f172a, CHANNEL_KERATIN);

      // Tall falcate 1-voxel thin dorsal fin & asymmetric heterocercal crescent tail fin (-Z)!
      g.sculptThinMembrane(
        { x: midX, y: 13.0, z: 30.5 },
        { x: midX, y: 24.8, z: 21.0 },
        { x: midX, y: 12.2, z: 20.5 },
        { color: 0x1e293b, edgeColor: 0x22d3ee, matKey: CHANNEL_KERATIN, thickness: 1, steps: 16 }
      );
      g.sculptThinMembrane(
        { x: midX, y: 9.2, z: 8.0 },
        { x: midX, y: 21.5, z: 1.2 },
        { x: midX, y: 8.2, z: 4.5 },
        { color: 0x0f172a, edgeColor: 0x38bdf8, matKey: CHANNEL_KERATIN, thickness: 1, steps: 16 }
      );
      g.sculptThinMembrane(
        { x: midX, y: 7.8, z: 8.0 },
        { x: midX, y: 1.5, z: 2.2 },
        { x: midX, y: 7.8, z: 4.5 },
        { color: 0x1e293b, edgeColor: 0x38bdf8, matKey: CHANNEL_KERATIN, thickness: 1, steps: 12 }
      );

      // Cavernous multi-row fanged abyssal shark jaws (+Z) & overhanging bioluminescent esca lure stalk
      g.sculptTaperedBeastSkull({
        cx: midX,
        y: 8.5,
        zBack: 38.0,
        length: 11.5,
        halfW: 5.0,
        height: 5.2,
        skullHex: 0x0f172a,
        snoutHex: 0x1e293b,
        jawHex: 0x94a3b8,
        fangHex: 0xf8fafc,
        eyeHex: 0x22d3ee,
        jawDrop: 2.0,
        fangZFracs: [0.32, 0.48, 0.64, 0.80],
      });

      g.sculptSpine(
        [
          { x: midX, y: 13.5, z: 41.5, rx: 1.2, color: 0x334155 },
          { x: midX, y: 23.0, z: 47.0, rx: 0.95, color: 0x475569 },
          { x: midX, y: 19.5, z: 51.5, rx: 0.85, color: 0x22d3ee },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
      );
      g.ellipsoid(midX, 17.5, 51.5, 2.2, 2.4, 2.2, (_ix, iy) =>
        iy >= 18 ? 0x86efac : 0x22d3ee,
      CHANNEL_EMISSIVE);
    },
  }),

  // 18. whitefur_snow_ape — 白毛雪猿
  Object.freeze({
    id: 'c6_mhe_whitefur_snow_ape',
    monsterSlug: 'whitefur_snow_ape',
    name: '白毛雪猿',
    nameEn: 'Whitefur Glacier Ape',
    lore: '群居于极寒冰川岩架，惯用结冰双拳砸碎地面掀翻猎人，火属性刀刃灼烧前臂可融去冰拳护甲。',
    category: 'creature',
    rigCategory: 'biped_brute',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [44, 38, 40],
    exactBounds: { min: { x: -0.728, y: 0, z: -0.476 }, max: { x: 0.728, y: 1.288, z: 0.476 } },
    declaredPrimitives: 48,
    declaredVertices: 6608,
    declaredDrawCalls: 3,
    threatRank: 'A',
    habitatBiome: 'glacier_ice_shelf',
    breakableParts: ['frost_armored_knuckles', 'icicle_shoulder_mane'],
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 5,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'primate', 'whitefur_snow_ape', 'ice_knuckle'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // Squat muscular hindlegs grounded at y = 0 (z = 11..15)
      g.sculptMirroredArticulatedLimb({
        hip: { x: midX - 5.5, y: 12.5, z: 13.0, rx: 3.0, ry: 3.2, rz: 3.0 },
        knee: { x: midX - 7.0, y: 7.5, z: 15.0, rx: 2.4, ry: 2.4, rz: 2.4 },
        ankle: { x: midX - 6.5, y: 1.8, z: 13.2, rx: 2.2, ry: 1.8, rz: 2.4 },
        footX: midX - 6.5,
        footZ: 14.0,
        upperHex: 0xe2e8f0,
        lowerHex: 0xcbd5e1,
        footOpts: {
          padR: 2.3,
          padHex: 0x334155,
          clawHex: 0x1e293b,
          toeOffsets: [-1.4, 0, 1.4],
          clawLen: 2.0,
          dewclaw: false,
        },
      });

      // Inclined gorilla torso: pelvis -> massive barrel chest with bare indigo slate pectorals
      g.sculptSpine(
        [
          { x: midX, y: 13.0, z: 12.5, rx: 6.2, ry: 5.0, rz: 4.5 },
          { x: midX, y: 19.5, z: 19.0, rx: 8.2, ry: 6.4, rz: 5.5 },
          { x: midX, y: 25.0, z: 23.5, rx: 8.6, ry: 5.8, rz: 4.8 },
        ],
        {
          channel: CHANNEL_PRIMARY,
          stepsPerSeg: 9,
          colorFn: (_t, x, y, z) => {
            if (z >= 24 && Math.abs(x - midX) <= 4.8 && y >= 16 && y <= 24) return 0x334155;
            return y <= 15 ? 0xcbd5e1 : 0xf8fafc;
          },
        }
      );

      // Colossal knuckle-walking arms terminating in faceted frost-crystal knuckle gauntlets grounded at y = 0!
      g.sculptMirroredSpine(
        [
          { x: midX - 9.2, y: 24.5, z: 23.0, rx: 3.8, color: 0xf8fafc },
          { x: 5.8, y: 15.5, z: 24.5, rx: 3.4, color: 0xe2e8f0 },
          { x: 6.2, y: 5.5, z: 28.5, rx: 3.8, color: 0x7dd3fc },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 9 }
      );
      g.mirroredEllipsoid(6.2, 3.6, 29.2, 4.2, 3.8, 4.2, (_ix, iy) =>
        iy <= 1 ? 0x0284c7 : 0x38bdf8,
      CHANNEL_KERATIN);
      g.mirroredBox(3, 0, 26, 9, 1, 32, 0x0284c7, CHANNEL_KERATIN);
      // Frost spike knuckles on fists
      for (const kz of [27, 29, 31]) {
        g.sculptMirroredSpine(
          [
            { x: 4.5, y: 4.5, z: kz, rx: 1.2 },
            { x: 2.2, y: 6.5, z: kz + 1.5, rx: 0.6 },
          ],
          { color: 0xe0f2fe, channel: CHANNEL_EMISSIVE, stepsPerSeg: 4 }
        );
      }

      // Jagged icicle shoulder mane & sagittal-crested roaring primate skull
      g.sculptMirroredSpine(
        [
          { x: midX - 8.5, y: 27.5, z: 22.0, rx: 2.0 },
          { x: midX - 13.5, y: 33.5, z: 18.5, rx: 0.8 },
        ],
        { color: 0xbae6fd, channel: CHANNEL_EMISSIVE, stepsPerSeg: 6 }
      );
      g.sculptTaperedBeastSkull({
        cx: midX,
        y: 28.0,
        zBack: 23.5,
        length: 9.0,
        halfW: 4.2,
        height: 5.4,
        skullHex: 0xf1f5f9,
        snoutHex: 0x1e293b,
        jawHex: 0x334155,
        fangHex: 0xfafaf9,
        eyeHex: 0xef4444,
        jawDrop: 1.4,
      });
    },
  }),

  // 19. ironscale_pangolin — 铁甲穿山 (4 chars! English: Ironscale Pangolin Beast)
  Object.freeze({
    id: 'c6_mhe_ironscale_pangolin',
    monsterSlug: 'ironscale_pangolin',
    name: '铁甲穿山',
    nameEn: 'Ironscale Pangolin Beast',
    lore: '掘穴穿行于废矿铁脉，遇险蜷缩成铁球滚动碾压，听见清脆金属敲击声会好奇探头露出软鼻。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.052,
    gridDims: [36, 28, 52],
    exactBounds: { min: { x: -0.442, y: 0, z: -0.858 }, max: { x: 0.442, y: 0.78, z: 0.858 } },
    declaredPrimitives: 69,
    declaredVertices: 5220,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'abandoned_iron_vein',
    breakableParts: ['overlapping_iron_scales', 'excavator_foreclaws'],
    weaknessDamageType: 'thunder_piercing',
    primaryStratumIndex: 3,
    dietCategory: 'lithovore',
    trophicTier: 3,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'ecology', 'pangolin', 'ironscale_pangolin', 'armored_roller'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // Sturdy hind paws & massive curved steel excavator foreclaws grounded at y = 0
      g.sculptMirroredArticulatedLimb({
        hip: { x: 9.5, y: 8.5, z: 16.5, rx: 2.5, ry: 2.8, rz: 2.6 },
        knee: { x: 7.5, y: 4.8, z: 15.5, rx: 2.0, ry: 2.0, rz: 2.0 },
        ankle: { x: 7.5, y: 1.6, z: 16.8, rx: 1.8, ry: 1.5, rz: 1.8 },
        footX: 7.5,
        footZ: 17.2,
        upperHex: 0x3f3f46,
        lowerHex: 0x52525b,
        footOpts: {
          padR: 1.9,
          padHex: 0x27272a,
          clawHex: 0xd4d4d8,
          toeOffsets: [-1.2, 0, 1.2],
          clawLen: 2.4,
        },
      });
      g.sculptMirroredArticulatedLimb({
        hip: { x: 9.0, y: 9.0, z: 32.0, rx: 2.8, ry: 3.0, rz: 2.8 },
        knee: { x: 6.2, y: 5.2, z: 33.0, rx: 2.2, ry: 2.2, rz: 2.2 },
        ankle: { x: 6.5, y: 1.8, z: 35.0, rx: 2.0, ry: 1.6, rz: 2.0 },
        footX: 6.5,
        footZ: 35.8,
        upperHex: 0x52525b,
        lowerHex: 0x3f3f46,
        footOpts: {
          padR: 2.1,
          padHex: 0x27272a,
          clawHex: 0xe4e4e7,
          toeOffsets: [-1.6, 0, 1.6],
          clawLen: 4.6,
        },
      });

      // High-arched imbricated dark-iron pangolin carapace dome + overlapping tiered scale bands
      g.sculptSpine(
        [
          { x: midX, y: 8.5, z: 15.0, rx: 6.8, ry: 5.6, rz: 3.5 },
          { x: midX, y: 11.2, z: 24.5, rx: 8.4, ry: 7.2, rz: 5.0 },
          { x: midX, y: 9.8, z: 34.0, rx: 6.6, ry: 5.5, rz: 3.8 },
        ],
        {
          channel: CHANNEL_KERATIN,
          stepsPerSeg: 11,
          colorFn: (_t, _x, y, z) => {
            if (y <= 6.2) return 0xa8a29e;
            return Math.round(z) % 4 === 0 ? 0xa1a1aa : Math.round(z) % 2 === 0 ? 0x27272a : 0x52525b;
          },
        }
      );
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 15,
        zEnd: 34,
        step: 3,
        yBaseFn: (_z, t) => 14.5 + Math.sin(t * Math.PI) * 3.2,
        maxHeight: 3.6,
        baseRadius: 2.2,
        lateralOffset: 1.2,
        flankOffset: 5.5,
        tiltZ: -2.2,
        baseHex: 0x27272a,
        midHex: 0x71717a,
        tipHex: 0xe4e4e7,
        channel: CHANNEL_KERATIN,
      });

      // Tapered tubular anteater snout (+Z) with vulnerable soft pink nose tip & amber eyes
      g.sculptSpine(
        [
          { x: midX, y: 8.8, z: 35.0, rx: 4.4, ry: 3.6, rz: 2.5, color: 0x3f3f46 },
          { x: midX, y: 7.4, z: 42.5, rx: 2.6, ry: 2.2, rz: 2.2, color: 0xa8a29e },
          { x: midX, y: 6.4, z: 48.5, rx: 1.4, ry: 1.3, rz: 1.5, color: 0xfda4af },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
      );
      g.mirroredSet(Math.round(midX - 3.2), 10, 39, 0xfbbf24, CHANNEL_EMISSIVE);
      g.mirroredSet(Math.round(midX - 3.2), 10, 38, 0x18181b, CHANNEL_KERATIN);
      g.box(Math.round(midX - 1), 6, 49, Math.round(midX + 1), 7, 50, 0xfda4af, CHANNEL_EMISSIVE);

      // Broad ground-sweeping overlapping iron-plated tail (-Z)
      g.sculptSpine(
        [
          { x: midX, y: 6.2, z: 14.0, rx: 5.5, ry: 3.8, rz: 2.5 },
          { x: midX, y: 3.5, z: 7.5, rx: 4.2, ry: 2.4, rz: 2.2 },
          { x: midX, y: 1.6, z: 1.8, rx: 2.6, ry: 1.4, rz: 1.6 },
        ],
        {
          channel: CHANNEL_KERATIN,
          stepsPerSeg: 8,
          colorFn: (_t, _x, _y, z) => (Math.round(z) % 3 === 0 ? 0xa1a1aa : 0x27272a),
        }
      );
    },
  }),

  // 20. gloomglow_medusa — 幽荧浮母
  Object.freeze({
    id: 'c6_mhe_gloomglow_medusa',
    eyelessWaiver: true,
    sculptScale: 0.54,
    monsterSlug: 'gloomglow_medusa',
    name: '幽荧浮母',
    nameEn: 'Gloomglow Drift Medusa',
    lore: '随地下潮湿气流漂浮于真菌洞窟，垂落触须带麻痹微光，远程射穿伞盖中央魔核可一击坠落。',
    category: 'creature',
    rigCategory: 'floating_cnidarian',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.054,
    gridDims: [40, 44, 40],
    exactBounds: { min: { x: -0.432, y: 0, z: -0.432 }, max: { x: 0.432, y: 1.242, z: 0.432 } },
    declaredPrimitives: 24,
    declaredVertices: 6724,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'fungal_glowforest_dome',
    breakableParts: ['central_mana_nucleus', 'paralytic_oral_arms'],
    weaknessDamageType: 'piercing_fire',
    primaryStratumIndex: 4,
    dietCategory: 'mana_parasite',
    trophicTier: 3,
    circadianHabit: 'mana_tide_cycle',
    tags: ['monster', 'ecology', 'cnidarian', 'gloomglow_medusa', 'floating_core'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      // 4 swirling fluted central oral arms + 8 spiraling stinging tentacles grounded at y = 0!
      for (const [ax, az] of [[-2.5, -2.5], [-2.5, 2.5], [2.5, -2.5], [2.5, 2.5]]) {
        g.sculptSpine(
          [
            { x: mid + ax * 1.4, y: 0.4, z: mid + az * 1.4, rx: 1.2, color: 0x4c1d95 },
            { x: mid - ax * 1.1, y: 11.0, z: mid + az * 1.2, rx: 1.6, color: 0x6b21a8 },
            { x: mid + ax * 0.8, y: 23.5, z: mid + az * 0.8, rx: 2.0, color: 0x581c87 },
          ],
          { channel: CHANNEL_PRIMARY, stepsPerSeg: 10 }
        );
        g.set(Math.round(mid + ax * 1.4), 0, Math.round(mid + az * 1.4), 0x3b0764, CHANNEL_PRIMARY);
      }

      for (let i = 0; i < 8; i += 1) {
        const ang0 = (i / 8) * Math.PI * 2;
        const ang1 = ang0 + 0.55;
        const rRim = 11.2;
        const xTop = mid + Math.cos(ang0) * rRim;
        const zTop = mid + Math.sin(ang0) * rRim;
        const xMid = mid + Math.cos(ang1) * (rRim * 0.85);
        const zMid = mid + Math.sin(ang1) * (rRim * 0.85);
        const xBot = mid + Math.cos(ang0 + 0.9) * (rRim * 0.65);
        const zBot = mid + Math.sin(ang0 + 0.9) * (rRim * 0.65);
        g.sculptSpine(
          [
            { x: xBot, y: 0.4, z: zBot, rx: 0.7 },
            { x: xMid, y: 12.0, z: zMid, rx: 0.85 },
            { x: xTop, y: 24.5, z: zTop, rx: 1.0 },
          ],
          {
            channel: i % 2 === 0 ? CHANNEL_EMISSIVE : CHANNEL_KERATIN,
            stepsPerSeg: 10,
            colorFn: (t) => (t < 0.3 ? 0x38bdf8 : 0xa855f7),
          }
        );
        g.set(Math.round(xBot), 0, Math.round(zBot), 0x38bdf8, CHANNEL_EMISSIVE);
      }

      // Scalloped multi-layered umbrella bell canopy (y = 24..42) with carved hollow subumbrella vault
      g.ellipsoid(mid, 28.5, mid, 13.8, 12.5, 13.8, (ix, iy, iz) => {
        if (iy < 24) return null;
        const dist2D = Math.hypot(ix - mid, iz - mid);
        if (iy <= 25 && dist2D >= 11.5) {
          return (ix + iz) % 2 === 0 ? 0x38bdf8 : 0xe879f9; // bioluminescent marginal lappets
        }
        return iy >= 36 ? 0x9333ea : iy >= 30 ? 0x6b21a8 : 0x3b0764;
      }, CHANNEL_PRIMARY);

      // Carve subumbrella cavity to expose the radiant central mana nucleus inside!
      // Wait: ellipsoid only writes when callback returns color; use clearBox/carve loop for clean cavity
      for (let iy = 23; iy <= 29; iy += 1) {
        for (let iz = 10; iz <= 29; iz += 1) {
          for (let ix = 10; ix <= 29; ix += 1) {
            if (Math.hypot(ix - mid, iz - mid) < 8.5 && Math.hypot(ix - mid, iz - mid) > 3.2) {
              g.clear(ix, iy, iz);
            }
          }
        }
      }

      // Pulsing faceted magenta-cyan mana nucleus suspended at center of bell!
      g.ellipsoid(mid, 28.5, mid, 4.2, 4.8, 4.2, (_ix, iy) =>
        iy >= 30 ? 0x38bdf8 : 0xf0abfc,
      CHANNEL_EMISSIVE);
    },
  }),

  // 21. redhorn_aurochs — 赤角蛮牛
  Object.freeze({
    id: 'c6_mhe_redhorn_aurochs',
    monsterSlug: 'redhorn_aurochs',
    name: '赤角蛮牛',
    nameEn: 'Redhorn Wild Aurochs',
    lore: '游荡在荒原碎石坡的暴躁巨兽，血红宽角蓄力顶撞可碎盾牌，绕至后侧连续削砍跟腱能令其跪地。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [44, 36, 50],
    exactBounds: { min: { x: -0.728, y: 0, z: -0.84 }, max: { x: 0.728, y: 1.176, z: 0.84 } },
    declaredPrimitives: 54,
    declaredVertices: 6684,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'steppe_shale_highlands',
    breakableParts: ['crimson_battle_horns', 'armored_shoulder_hump'],
    weaknessDamageType: 'slashing_ice',
    primaryStratumIndex: 0,
    dietCategory: 'herbivore',
    trophicTier: 3,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'bovine', 'redhorn_aurochs', 'heavy_charger'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedQuadrupedChassis(g, {
        legX: 11,
        hindZ: 11,
        foreZ: 29,
        torsoY0: 11,
        torsoY1: 24,
        torsoZ0: 9,
        torsoZ1: 33,
        headY0: 14,
        headY1: 22,
        headLen: 10.0,
        headHalfW: 4.2,
        jawDrop: 0.7,
        footPadR: 2.0,
        hoofHex: 0x18181b,
        jointHex: 0x292524,
        limbHex: 0x3f2e21,
        hideHex: 0x451a03,
        bellyHex: 0x292524,
        backHex: 0x271306,
        snoutHex: 0x78716c,
        eyeHex: 0xf97316,
        isClawed: false,
      });

      // Towering armored shoulder hump, shaggy pendulous throat dewlap & tufted switch tail
      g.ellipsoid(midX, 25.5, 27.5, 6.8, 4.6, 7.2, 0x271306, CHANNEL_PRIMARY);
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 22,
        zEnd: 32,
        step: 3,
        yBase: 28.5,
        maxHeight: 3.5,
        baseRadius: 2.2,
        lateralOffset: 1.2,
        flankScutes: false,
        tiltZ: -1.4,
        baseHex: 0x1c1917,
        tipHex: 0x7f1d1d,
        channel: CHANNEL_KERATIN,
      });
      g.sculptSpine(
        [
          { x: midX, y: 13.5, z: 31.0, rx: 2.6, ry: 3.2, rz: 2.5 },
          { x: midX, y: 10.5, z: 36.5, rx: 1.8, ry: 2.8, rz: 2.2 },
        ],
        { color: 0x292524, channel: CHANNEL_PRIMARY, stepsPerSeg: 6 }
      );
      g.sculptSpine(
        [
          { x: midX, y: 20.0, z: 9.0, rx: 1.4, color: 0x451a03 },
          { x: midX, y: 11.0, z: 3.5, rx: 1.8, color: 0x1c1917 },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 7 }
      );

      // Wide lateral-then-forward sweeping blood-crimson battle horns!
      g.sculptMirroredSpine(
        [
          { x: midX - 3.6, y: 21.5, z: 37.5, rx: 2.2, color: 0x7f1d1d },
          { x: 6.5, y: 22.8, z: 38.5, rx: 1.8, color: 0xb91c1c },
          { x: 2.4, y: 26.5, z: 43.5, rx: 1.3, color: 0xdc2626 },
          { x: 4.5, y: 30.2, z: 47.5, rx: 0.75, color: 0xfca5a5 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
      );
      g.mirroredSet(4, 30, 48, 0xfca5a5, CHANNEL_EMISSIVE);
    },
  }),

  // 22. greywing_stonebeast — 灰翼石兽
  Object.freeze({
    id: 'c6_mhe_greywing_stonebeast',
    sculptScale: 0.55,
    monsterSlug: 'greywing_stonebeast',
    name: '灰翼石兽',
    nameEn: 'Greywing Gargoyle Stonebeast',
    lore: '常伪装成古堡残垣风化石像，灰岩翼膜拍击掀起砂尘，重锤猛砸钙化翼骨关节可使其无法腾空。',
    category: 'creature',
    rigCategory: 'winged_wyvern',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [48, 38, 46],
    exactBounds: { min: { x: -0.672, y: 0, z: -0.644 }, max: { x: 0.672, y: 1.12, z: 0.644 } },
    declaredPrimitives: 68,
    declaredVertices: 6428,
    declaredDrawCalls: 3,
    threatRank: 'A',
    habitatBiome: 'ruined_citadel_parapets',
    breakableParts: ['calcified_wing_spars', 'granite_brow_horns'],
    weaknessDamageType: 'bludgeoning_water',
    primaryStratumIndex: 3,
    dietCategory: 'lithovore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'ecology', 'gargoyle', 'greywing_stonebeast', 'stone_wing'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedQuadrupedChassis(g, {
        legX: 12,
        hindZ: 11,
        foreZ: 27,
        torsoY0: 10,
        torsoY1: 22,
        torsoZ0: 9,
        torsoZ1: 30,
        headY0: 19,
        headY1: 26,
        headLen: 9.0,
        headHalfW: 3.8,
        jawDrop: 1.3,
        footPadR: 2.1,
        hoofHex: 0x27272a,
        jointHex: 0x52525b,
        limbHex: 0x71717a,
        hideHex: 0x78716c,
        bellyHex: 0xa8a29e,
        backHex: 0x57534e,
        snoutHex: 0x52525b,
        eyeHex: 0x34d399,
        isClawed: true,
      });

      // Calcified ash-bone wing-spars & 1-voxel thin weathered slate bat-wing membranes!
      const sh = { x: midX - 5.0, y: 21.5, z: 26.5 };
      const apex = { x: 4.5, y: 34.0, z: 24.5 };
      const tip = { x: 1.5, y: 26.5, z: 12.5 };
      const midFinger = { x: 4.8, y: 18.0, z: 11.5 };
      const rootBack = { x: midX - 4.8, y: 16.5, z: 14.5 };

      g.sculptMirroredMembrane(apex, tip, midFinger, {
        color: 0x52525b,
        edgeColor: 0x3f3f46,
        channel: CHANNEL_PRIMARY,
        thickness: 1,
        steps: 20,
      });
      g.sculptMirroredMembrane(sh, apex, midFinger, {
        color: 0x71717a,
        edgeColor: 0x3f3f46,
        channel: CHANNEL_PRIMARY,
        thickness: 1,
        steps: 20,
      });
      g.sculptMirroredMembrane(sh, midFinger, rootBack, {
        color: 0x52525b,
        edgeColor: 0x3f3f46,
        channel: CHANNEL_PRIMARY,
        thickness: 1,
        steps: 16,
      });

      g.sculptMirroredSpine(
        [
          { ...sh, rx: 1.6 },
          { ...apex, rx: 1.4 },
          { ...tip, rx: 0.8 },
        ],
        { color: 0xd6d3d1, channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
      );
      g.sculptMirroredSpine(
        [
          { ...apex, rx: 1.0 },
          { ...midFinger, rx: 0.7 },
        ],
        { color: 0xd6d3d1, channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
      );

      // Swept granite gargoyle horns & arrow-spade tail
      g.sculptMirroredSpine(
        [
          { x: midX - 2.6, y: 25.5, z: 33.8, rx: 1.4, color: 0xa8a29e },
          { x: midX - 5.2, y: 32.5, z: 30.0, rx: 0.7, color: 0xe7e5e4 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );
      g.sculptSpine(
        [
          { x: midX, y: 16.5, z: 9.0, rx: 1.8, color: 0x57534e },
          { x: midX, y: 12.0, z: 2.5, rx: 1.2, color: 0x52525b },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
      );
      g.sculptMirroredMembrane(
        { x: midX, y: 12.5, z: 4.5 },
        { x: midX - 3.6, y: 12.5, z: 2.2 },
        { x: midX, y: 12.0, z: 0.8 },
        { color: 0x57534e, edgeColor: 0xd6d3d1, channel: CHANNEL_KERATIN, thickness: 1, steps: 8 }
      );
    },
  }),

  // 23. sandstone_boa — 砂岩土蟒
  Object.freeze({
    id: 'c6_mhe_sandstone_boa',
    monsterSlug: 'sandstone_boa',
    name: '砂岩土蟒',
    nameEn: 'Sandstone Burrowing Boa',
    lore: '盘卷于干涸河床砂岩缝隙伺机绞杀，换皮期旧蜕留于洞口，冰霜冷却其腹部鳞片可大幅迟缓盘绕。',
    category: 'creature',
    rigCategory: 'serpentine',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.052,
    gridDims: [44, 34, 44],
    exactBounds: { min: { x: -0.624, y: 0, z: -0.572 }, max: { x: 0.624, y: 0.988, z: 0.572 } },
    declaredPrimitives: 15,
    declaredVertices: 5332,
    declaredDrawCalls: 3,
    threatRank: 'C',
    habitatBiome: 'dry_sandstone_arroyo',
    breakableParts: ['sandstone_hood_plates', 'rattle_tail_ridge'],
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'ecology', 'serpent', 'sandstone_boa', 'constrictor'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      // Continuous organic coiled constrictor loop grounded at y = 0..6 + rearing S-curved strike neck!
      const coilPts = [
        { x: 28.0, y: 13.5, z: 9.0, rx: 1.5 }, // rattle tail spire tip
        { x: 30.0, y: 3.2, z: 9.5, rx: 3.0 },
        { x: 13.0, y: 3.4, z: 8.5, rx: 3.6 },
        { x: 7.5, y: 3.5, z: 20.5, rx: 3.9 },
        { x: 13.5, y: 3.6, z: 33.5, rx: 4.1 },
        { x: 31.0, y: 3.6, z: 33.0, rx: 4.1 },
        { x: 35.5, y: 3.8, z: 20.0, rx: 3.9 },
        { x: 22.0, y: 7.2, z: 18.0, rx: 3.6 },
        { x: 18.5, y: 17.5, z: 20.5, rx: 3.3 },
        { x: mid, y: 26.5, z: 26.5, rx: 3.1 },
      ];
      g.sculptSpine(coilPts, {
        channel: CHANNEL_PRIMARY,
        stepsPerSeg: 10,
        colorFn: (t, x, y, z) => {
          if (t < 0.11) return Math.round(y) % 2 === 0 ? 0xfef3c7 : 0x92400e; // segmented rattle
          if (y <= 1.8) return 0xfef3c7; // pale ventral scutes
          return (Math.round(x) + Math.round(z)) % 5 === 0 ? 0x78350f : 0xc29b61;
        },
      });

      // Flared 1-voxel thin sandstone hood plates behind rearing viper head
      g.sculptMirroredMembrane(
        { x: mid - 2.4, y: 28.0, z: 27.5 },
        { x: mid - 8.2, y: 24.5, z: 24.0 },
        { x: mid - 3.0, y: 18.5, z: 21.5 },
        { color: 0xa16207, edgeColor: 0x78350f, channel: CHANNEL_KERATIN, thickness: 1, steps: 14 }
      );

      // Triangular pit-viper skull with long curved venomous fangs & slit amber eyes
      g.sculptTaperedBeastSkull({
        cx: mid,
        y: 26.2,
        zBack: 26.5,
        length: 10.5,
        halfW: 3.8,
        height: 3.8,
        skullHex: 0x92400e,
        snoutHex: 0xc29b61,
        jawHex: 0xfef3c7,
        fangHex: 0xfafaf9,
        eyeHex: 0xfacc15,
        jawDrop: 1.6,
      });
    },
  }),

  // 24. jadescale_waterbeast — 翠鳞水兽
  Object.freeze({
    id: 'c6_mhe_jadescale_waterbeast',
    monsterSlug: 'jadescale_waterbeast',
    name: '翠鳞水兽',
    nameEn: 'Jadescale Marsh Waterbeast',
    lore: '栖居大泽芦苇泥滩，颈圈黄色海绵鬃毛饱吸河水防旱，火烤吸干颈鬃水分后其翻滚扑击便会枯竭。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.054,
    gridDims: [40, 28, 54],
    exactBounds: { min: { x: -0.621, y: 0, z: -0.918 }, max: { x: 0.621, y: 0.702, z: 0.918 } },
    declaredPrimitives: 74,
    declaredVertices: 5628,
    declaredDrawCalls: 3,
    threatRank: 'B',
    habitatBiome: 'reed_delta_mudflats',
    breakableParts: ['spongy_water_mane', 'jade_paddle_tail'],
    weaknessDamageType: 'fire_thunder',
    primaryStratumIndex: 2,
    dietCategory: 'carnivore',
    trophicTier: 3,
    circadianHabit: 'diurnal',
    tags: ['monster', 'ecology', 'leviathan', 'jadescale_waterbeast', 'amphibious'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptArticulatedSaurianChassis(g, {
        hindZ: 18,
        foreZ: 34,
        torsoZ0: 16,
        torsoZ1: 37,
        pelvisY: 8.0,
        pelvisRx: 5.0,
        pelvisRy: 3.8,
        bellyCenterY: 7.8,
        ribRx: 6.4,
        ribRy: 4.4,
        shoulderY: 8.8,
        shoulderRx: 5.8,
        shoulderRy: 4.2,
        neckY: 10.6,
        neckRx: 5.0,
        neckRy: 4.0,
        bellyYMax: 5.8,
        backYMin: 10.8,
        headY: 10.6,
        headLen: 12.0,
        headHalfW: 4.0,
        headH: 4.2,
        jawDrop: 1.2,
        clawHex: 0xfef08a,
        limbHex: 0x0f766e,
        hideHex: 0x10b981,
        bellyHex: 0xd1fae5,
        backHex: 0x047857,
        eyeHex: 0x38bdf8,
      });

      // Voluminous sculpted golden spongy water-storing neck mane lobes & glistening water droplets!
      for (const [lx, ly, lz, rx, ry] of [
        [midX, 13.5, 36.5, 7.6, 5.2],
        [midX - 5.8, 10.2, 37.5, 3.8, 4.4],
        [midX + 5.8, 10.2, 37.5, 3.8, 4.4],
      ]) {
        g.ellipsoid(lx, ly, lz, rx, ry, 4.4, (ix, iy, iz) => {
          if ((ix + iy + iz) % 6 === 0) return 0xca8a04; // porous sponge chambers
          return iy >= 15 ? 0xfef08a : 0xfacc15;
        }, CHANNEL_KERATIN);
      }
      for (const dz of [35, 38, 40]) {
        g.mirroredSet(Math.round(midX - 8.2), 11, dz, 0x38bdf8, CHANNEL_EMISSIVE);
      }

      // Swept head crest & emerald dorsal fin scutes + broad webbed jade paddle tail (-Z)
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 17,
        zEnd: 33,
        step: 3,
        yBase: 11.4,
        maxHeight: 3.4,
        baseRadius: 1.4,
        lateralOffset: 0.6,
        flankScutes: false,
        tiltZ: -1.8,
        baseHex: 0x065f46,
        tipHex: 0x34d399,
        channel: CHANNEL_KERATIN,
      });
      g.sculptSpine(
        [
          { x: midX, y: 7.4, z: 16.0, rx: 3.8, ry: 3.0, rz: 2.4 },
          { x: midX, y: 5.2, z: 9.0, rx: 3.2, ry: 2.2, rz: 2.2 },
          { x: midX, y: 3.5, z: 2.5, rx: 2.0, ry: 1.6, rz: 1.8 },
        ],
        { color: 0x059669, channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
      );
      g.sculptMirroredMembrane(
        { x: midX - 1.5, y: 4.5, z: 10.5 },
        { x: midX - 7.8, y: 3.2, z: 3.8 },
        { x: midX, y: 3.2, z: 1.0 },
        { color: 0x34d399, edgeColor: 0xa7f3d0, channel: CHANNEL_KERATIN, thickness: 1, steps: 14 }
      );
    },
  }),
]);
