/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameMonsterSpecs.js
 * 16 Subspecies & Endgame Original Ecological Monsters (`c8_end_<endgameSpeciesSlug>`)
 * for Wave 8 Round C8 Agent 8 (`pack_c8_mh_subspecies_and_endgame_gear`, Resculpt Wave R1-05).
 *
 * Resculpt Wave R1-05 upgrades:
 * - Refined `voxelSizeMeters` down from 0.11-0.16m to `0.056-0.068m` (`0.016m` on #16 sand ray).
 * - Sculpted S-curved spines/necks/tails, 1-voxel thin wing & fin membranes supported by
 *   radiating phalanges, staggered elemental crystal/magma dorsal spires, 3-joint articulated
 *   muscular limbs with splayed claws/hooves, and recessed dual-tone eyes with Baked Vertex AO.
 */

import {
  CH_BASE,
  CH_GLOW,
  CH_HARD,
  shadeColorHex,
} from './endgameVoxelMesher.js';

function sculptSubspeciesQuadrupedChassis(g, cfg) {
  const midX = (g.nx - 1) * 0.5;
  const waistY = (cfg.torsoY0 + cfg.torsoY1) * 0.5;
  const chestHalfW = cfg.chestRx ?? (midX - cfg.legX + 0.8);

  g.sculptSpine(
    [
      { x: midX, y: waistY + 0.4, z: cfg.torsoZ0, rx: chestHalfW * 0.88, ry: (cfg.torsoY1 - cfg.torsoY0) * 0.46, rz: 3.0 },
      { x: midX, y: waistY + 0.2, z: (cfg.torsoZ0 + cfg.torsoZ1) * 0.44, rx: chestHalfW * 0.78, ry: (cfg.torsoY1 - cfg.torsoY0) * 0.42, rz: 3.5 },
      { x: midX, y: waistY + 0.9, z: cfg.torsoZ1 - 2.5, rx: chestHalfW, ry: (cfg.torsoY1 - cfg.torsoY0) * 0.54, rz: 3.8 },
      { x: midX, y: cfg.headY0 + 0.8, z: cfg.torsoZ1 + 2.2, rx: chestHalfW * 0.62, ry: 2.8, rz: 2.5 },
    ],
    {
      channel: CH_BASE,
      stepsPerSeg: 10,
      colorFn: (_t, _x, y) => {
        if (y <= cfg.torsoY0 + 1) return cfg.bellyHex;
        if (y >= cfg.torsoY1 - 1) return cfg.backHex;
        return cfg.hideHex;
      },
    }
  );

  // Articulated hindlimbs
  g.sculptMirroredArticulatedLimb({
    hip: { x: cfg.legX + 1.2, y: waistY, z: cfg.hindZ + 1.0, rx: 2.3, ry: 2.8, rz: 2.6 },
    knee: { x: cfg.legX + 0.4, y: Math.max(4.2, cfg.torsoY0 * 0.58), z: cfg.hindZ - 1.4, rx: 1.6, ry: 1.8, rz: 1.7 },
    ankle: { x: cfg.legX + 0.5, y: 1.6, z: cfg.hindZ + 0.4, rx: 1.4, ry: 1.4, rz: 1.5 },
    footX: cfg.legX + 0.5,
    footZ: cfg.hindZ + 0.8,
    upperHex: cfg.hideHex,
    lowerHex: cfg.limbHex,
    footOpts: {
      padR: cfg.footPadR ?? 1.8,
      padHex: cfg.footHex,
      clawHex: cfg.footHex,
      toeOffsets: cfg.isClawed ? [-1.4, 0, 1.4] : [-0.7, 0.7],
      clawLen: cfg.isClawed ? 2.8 : 1.7,
      dewclaw: Boolean(cfg.isClawed),
    },
  });

  // Articulated forelimbs
  g.sculptMirroredArticulatedLimb({
    hip: { x: cfg.legX + 1.1, y: waistY + 0.5, z: cfg.foreZ, rx: 2.3, ry: 2.9, rz: 2.4 },
    knee: { x: cfg.legX + 0.5, y: Math.max(4.2, cfg.torsoY0 * 0.56), z: cfg.foreZ - 0.8, rx: 1.6, ry: 1.7, rz: 1.6 },
    ankle: { x: cfg.legX + 0.6, y: 1.6, z: cfg.foreZ + 0.6, rx: 1.4, ry: 1.4, rz: 1.5 },
    footX: cfg.legX + 0.6,
    footZ: cfg.foreZ + 1.0,
    upperHex: cfg.hideHex,
    lowerHex: cfg.limbHex,
    footOpts: {
      padR: cfg.footPadR ?? 1.8,
      padHex: cfg.footHex,
      clawHex: cfg.footHex,
      toeOffsets: cfg.isClawed ? [-1.4, 0, 1.4] : [-0.7, 0.7],
      clawLen: cfg.isClawed ? 2.9 : 1.7,
      dewclaw: Boolean(cfg.isClawed),
    },
  });

  g.sculptTaperedBeastSkull({
    cx: midX,
    y: cfg.headY0 + 1.2,
    zBack: cfg.torsoZ1 + 1.8,
    length: cfg.headLen ?? 9.5,
    halfW: cfg.headHalfW ?? 3.8,
    height: (cfg.headY1 - cfg.headY0) + 0.8,
    skullHex: cfg.backHex,
    snoutHex: cfg.snoutHex ?? shadeColorHex(cfg.hideHex, 1.12),
    jawHex: shadeColorHex(cfg.hideHex, 0.86),
    fangHex: 0xfafaf9,
    eyeHex: cfg.eyeHex,
    jawDrop: cfg.jawDrop ?? 1.1,
    monocular: cfg.monocular === true,
  });
}

function sculptSubspeciesWingedWyvernChassis(g, cfg) {
  const midX = (g.nx - 1) * 0.5;
  const cz = cfg.chestZ ?? Math.round(g.nz * 0.44);

  g.sculptMirroredArticulatedLimb({
    hip: { x: midX - 4.4, y: 12.5, z: cz - 2.0, rx: 2.6, ry: 3.0, rz: 2.8 },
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

  g.sculptSpine(
    [
      { x: midX, y: 11.5, z: cz - 5.5, rx: 3.6, ry: 3.4, rz: 3.0 },
      { x: midX, y: 14.4, z: cz, rx: 4.9, ry: 4.5, rz: 3.8 },
      { x: midX, y: 17.8, z: cz + 4.8, rx: 3.6, ry: 3.4, rz: 2.8 },
      { x: midX, y: 22.0, z: cz + 7.6, rx: 2.6, ry: 2.6, rz: 2.4 },
      { x: midX, y: 24.2, z: cz + 10.6, rx: 2.5, ry: 2.4, rz: 2.2 },
    ],
    {
      channel: CH_BASE,
      stepsPerSeg: 9,
      colorFn: (_t, x, y, z) => {
        if (z >= cz - 1 && y <= 13.8 && Math.abs(x - midX) <= 2.6) return cfg.bellyHex;
        if (y >= 17.8 && Math.abs(x - midX) <= 2.0) return cfg.backHex;
        return cfg.hideHex;
      },
    }
  );

  g.sculptTaperedBeastSkull({
    cx: midX,
    y: 23.4,
    zBack: cz + 10.5,
    length: cfg.headLen ?? 9.8,
    halfW: 3.4,
    height: 3.9,
    skullHex: cfg.backHex,
    snoutHex: cfg.jawHex,
    jawHex: shadeColorHex(cfg.jawHex, 0.85),
    fangHex: 0xf8fafc,
    eyeHex: cfg.eyeHex,
    jawDrop: 1.3,
  });

  // 1-voxel thin spread dragon/raptor wings + radiating wing-finger bones + thumb claw!
  const sh = { x: midX - 4.0, y: 17.0, z: cz + 3.0 };
  const elb = { x: midX - 9.2, y: 20.0, z: cz + 1.2 };
  const wrist = { x: 4.2, y: 24.6, z: cz + 2.6 };
  const tipOuter = { x: 1.2, y: 20.8, z: cz - 6.8 };
  const fingerMid = { x: 2.8, y: 15.8, z: cz - 8.4 };
  const fingerInner = { x: 7.4, y: 13.6, z: cz - 7.2 };
  const flankRoot = { x: midX - 3.6, y: 13.2, z: cz - 3.5 };

  const memCh = cfg.membraneCh ?? CH_BASE;
  const edgeCol = cfg.membraneEdgeHex ?? shadeColorHex(cfg.membraneHex, 0.76);
  g.sculptMirroredMembrane(wrist, tipOuter, fingerMid, {
    color: cfg.membraneHex,
    edgeColor: edgeCol,
    channel: memCh,
    thickness: 1,
    steps: 24,
  });
  g.sculptMirroredMembrane(wrist, fingerMid, fingerInner, {
    color: shadeColorHex(cfg.membraneHex, 0.92),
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
    color: shadeColorHex(cfg.membraneHex, 0.88),
    edgeColor: edgeCol,
    channel: memCh,
    thickness: 1,
    steps: 20,
  });

  g.sculptMirroredSpine(
    [
      { ...sh, rx: 1.5 },
      { ...elb, rx: 1.3 },
      { ...wrist, rx: 1.2 },
      { ...tipOuter, rx: 0.75 },
    ],
    { color: cfg.sparHex, channel: CH_HARD, stepsPerSeg: 9 }
  );
  g.sculptMirroredSpine(
    [
      { ...wrist, rx: 0.95 },
      { ...fingerMid, rx: 0.65 },
    ],
    { color: cfg.sparHex, channel: CH_HARD, stepsPerSeg: 8 }
  );
  g.sculptMirroredSpine(
    [
      { ...wrist, rx: 0.95 },
      { ...fingerInner, rx: 0.65 },
    ],
    { color: cfg.sparHex, channel: CH_HARD, stepsPerSeg: 8 }
  );
  g.sculptMirroredSpine(
    [
      { x: wrist.x, y: wrist.y + 0.5, z: wrist.z + 0.5, rx: 0.9 },
      { x: wrist.x - 0.6, y: wrist.y + 2.4, z: wrist.z + 2.5, rx: 0.55 },
    ],
    { color: cfg.clawHex, channel: CH_HARD, stepsPerSeg: 5 }
  );
}

export const ENDGAME_MONSTER_SPECS = Object.freeze([
  // 1. storm_azurewyvern — 雷暴苍翼龙
  Object.freeze({
    id: 'c8_end_storm_azurewyvern',
    endgameSpeciesSlug: 'storm_azurewyvern',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'thunderhead_sky_crags',
    threatTier: 'SS',
    name: '雷暴苍翼龙',
    nameEn: 'Stormwing Azure Wyvern',
    lore: '常年穿行雷暴云海的高阶飞龙亚种，双翼翼膜布满蓝白导电脉络，趁其落地引雷充能时冰刃斩翼可破蓄电膜。',
    category: 'creature',
    rigCategory: 'biped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.066,
    gridDims: [52, 36, 52],
    exactBounds: { min: { x: -1.089, y: 0, z: -0.957 }, max: { x: 1.089, y: 1.32, z: 0.957 } },
    declaredPrimitives: 72,
    declaredVertices: 6868,
    declaredDrawCalls: 3,
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'storm_azurewyvern', 'thunder_wyvern'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSubspeciesWingedWyvernChassis(g, {
        chestZ: 24,
        clawHex: 0x0f172a,
        limbHex: 0x1e3a8a,
        hideHex: 0x1d4ed8,
        bellyHex: 0xe0f2fe,
        backHex: 0x172554,
        jawHex: 0x93c5fd,
        sparHex: 0xfacc15,
        membraneHex: 0x0284c7,
        membraneEdgeHex: 0x38bdf8,
        membraneCh: CH_HARD,
        eyeHex: 0xfef08a,
      });

      // Glowing lightning capacitor veins across wings + swept golden storm-horns + forked thunder tail!
      g.sculptMirroredSpine(
        [
          { x: 5.5, y: 22.8, z: 24.5, rx: 0.8 },
          { x: 9.5, y: 17.5, z: 19.5, rx: 0.7 },
        ],
        { color: 0xfef08a, channel: CH_GLOW, stepsPerSeg: 7 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 2.2, y: 26.5, z: 36.2, rx: 1.4, color: 0xf59e0b },
          { x: midX - 4.8, y: 31.8, z: 30.2, rx: 0.7, color: 0xfef08a },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 18,
        zEnd: 32,
        step: 3,
        yBaseFn: (_z, t) => 15.8 + t * 7.6,
        maxHeight: 4.2,
        baseRadius: 1.4,
        lateralOffset: 0.6,
        flankScutes: false,
        tiltZ: -1.8,
        baseHex: 0x1e40af,
        tipHex: 0x7dd3fc,
        channel: CH_GLOW,
      });
      g.sculptSpine(
        [
          { x: midX, y: 11.2, z: 18.5, rx: 3.2, color: 0x1e3a8a },
          { x: midX + 0.8, y: 8.2, z: 11.0, rx: 2.2, color: 0x1d4ed8 },
          { x: midX, y: 6.8, z: 4.5, rx: 1.5, color: 0x172554 },
        ],
        { channel: CH_BASE, stepsPerSeg: 9 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 0.6, y: 6.8, z: 4.5, rx: 1.1 },
          { x: midX - 4.2, y: 8.8, z: 1.2, rx: 0.65 },
        ],
        { color: 0x38bdf8, channel: CH_GLOW, stepsPerSeg: 5 }
      );
    },
  }),

  // 2. rediron_moltencrab — 赤铁熔甲蟹
  Object.freeze({
    id: 'c8_end_rediron_moltencrab',
    endgameSpeciesSlug: 'rediron_moltencrab',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'hydrothermal_magma_vent',
    threatTier: 'S',
    name: '赤铁熔甲蟹',
    nameEn: 'Rediron Molten-Shell Crab',
    lore: '栖居海底火山热泉口的变异巨蟹，甲壳吸饱赤铁矿浆通红发烫，水冰重锤连击铰链冷却脆化后可敲断巨蟹螯。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.062,
    gridDims: [46, 30, 44],
    exactBounds: { min: { x: -0.837, y: 0, z: -0.744 }, max: { x: 0.837, y: 0.868, z: 0.744 } },
    declaredPrimitives: 42,
    declaredVertices: 6948,
    declaredDrawCalls: 3,
    weaknessDamageType: 'water_ice_bludgeoning',
    primaryStratumIndex: 6,
    dietCategory: 'lithovore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'subspecies', 'endgame', 'rediron_moltencrab', 'molten_crustacean'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      for (const [lz, zSkew] of [[10, -2.2], [15, -0.8], [20, 0.8], [25, 2.2]]) {
        g.sculptMirroredSpine(
          [
            { x: 13.0, y: 7.0, z: lz, rx: 1.6, color: 0x7f1d1d },
            { x: 6.2, y: 10.6, z: lz + zSkew * 0.6, rx: 1.35, color: 0x991b1b },
            { x: 2.8, y: 4.5, z: lz + zSkew, rx: 1.05, color: 0x450a0a },
            { x: 2.0, y: 0.3, z: lz + zSkew * 1.1, rx: 0.75, color: 0x18181b },
          ],
          { channel: CH_HARD, stepsPerSeg: 7 }
        );
        g.mirroredSet(2, 0, Math.round(lz + zSkew * 1.1), 0x18181b, CH_HARD);
      }

      // Red-iron volcanic fortress carapace + hydrothermal magma vents
      g.ellipsoid(midX, 9.8, 18.5, 12.4, 5.6, 10.2, (_ix, iy) =>
        iy <= 5 ? 0x27272a : iy >= 13 ? 0x7f1d1d : 0xb91c1c,
      CH_HARD);
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 12,
        zEnd: 24,
        step: 3,
        yBase: 14.2,
        maxHeight: 6.0,
        baseRadius: 2.6,
        lateralOffset: 2.2,
        flankOffset: 6.0,
        tiltZ: -1.4,
        baseHex: 0x27272a,
        midHex: 0xea580c,
        tipHex: 0xfef08a,
        channel: CH_GLOW,
      });

      // Stalked molten eyes + twin symmetrical red-iron siege crusher pincers (+Z)!
      g.sculptMirroredSpine(
        [
          { x: midX - 3.6, y: 11.2, z: 27.5, rx: 0.9, color: 0x7f1d1d },
          { x: midX - 4.4, y: 15.0, z: 29.2, rx: 0.95, color: 0xfef08a },
        ],
        { channel: CH_GLOW, stepsPerSeg: 5 }
      );
      g.sculptMirroredSpine(
        [
          { x: 11.8, y: 7.8, z: 26.0, rx: 2.4, color: 0x7f1d1d },
          { x: 7.2, y: 8.5, z: 32.0, rx: 3.0, color: 0x991b1b },
          { x: 8.8, y: 7.2, z: 39.5, rx: 3.2, color: 0xb91c1c },
        ],
        { channel: CH_BASE, stepsPerSeg: 8 }
      );
      g.sculptMirroredSpine(
        [
          { x: 7.5, y: 11.2, z: 32.5, rx: 2.4, color: 0xdc2626 },
          { x: 9.2, y: 10.8, z: 40.5, rx: 1.4, color: 0xfacc15 },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );
      g.mirroredBox(8, 8, 36, 10, 9, 40, 0xfef08a, CH_GLOW);
    },
  }),

  // 3. frostbone_archmammoth — 霜骸古猛犸
  Object.freeze({
    id: 'c8_end_frostbone_archmammoth',
    endgameSpeciesSlug: 'frostbone_archmammoth',
    variantClassification: 'elder_deviant',
    habitatBiome: 'polar_glacier_graveyard',
    threatTier: 'SS',
    name: '霜骸古猛犸',
    nameEn: 'Frostbone Arch-Mammoth',
    lore: '存活数百年的雪原古猛犸历战个体，外覆苍白冻骨甲片，引其蓄力冲撞冰壁卡牙硬直时火锤猛砸可断弯巨牙。',
    category: 'creature',
    rigCategory: 'colossus',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.068,
    gridDims: [44, 44, 58],
    sculptScale: 0.49,
    exactBounds: { min: { x: -0.612, y: 0, z: -0.85 }, max: { x: 0.612, y: 1.292, z: 0.85 } },
    declaredPrimitives: 65,
    declaredVertices: 6660,
    declaredDrawCalls: 3,
    weaknessDamageType: 'fire_bludgeoning',
    primaryStratumIndex: 5,
    dietCategory: 'herbivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'frostbone_archmammoth', 'bone_mammoth'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 4 massive articulated woolly pillar legs grounded at y = 0
      for (const lz of [13, 31]) {
        g.sculptMirroredArticulatedLimb({
          hip: { x: 11.5, y: 15.0, z: lz, rx: 3.6, ry: 4.0, rz: 3.6 },
          knee: { x: 10.5, y: 8.5, z: lz + 0.5, rx: 3.0, ry: 3.0, rz: 3.0 },
          ankle: { x: 10.5, y: 2.0, z: lz + 0.8, rx: 2.8, ry: 2.0, rz: 2.8 },
          footX: 10.5,
          footZ: lz + 1.0,
          upperHex: 0x334155,
          lowerHex: 0x1e293b,
          footOpts: {
            padR: 2.8,
            padHex: 0x0f172a,
            clawHex: 0xcbd5e1,
            toeOffsets: [-1.6, 0, 1.6],
            clawLen: 2.0,
            dewclaw: false,
          },
        });
      }

      // Towering humped woolly mammoth body + external curved pale frost-bone rib exoskeleton!
      g.sculptSpine(
        [
          { x: midX, y: 18.0, z: 11.0, rx: 8.2, ry: 7.2, rz: 4.5, color: 0x334155 },
          { x: midX, y: 22.0, z: 22.0, rx: 10.2, ry: 9.0, rz: 6.0, color: 0x475569 },
          { x: midX, y: 25.5, z: 33.5, rx: 9.5, ry: 9.5, rz: 5.5, color: 0x334155 },
        ],
        { channel: CH_BASE, stepsPerSeg: 10 }
      );
      for (const rz of [16, 22, 28, 33]) {
        g.sculptMirroredSpine(
          [
            { x: midX - 2.0, y: 31.5, z: rz, rx: 1.6, color: 0xf8fafc },
            { x: 8.5, y: 24.0, z: rz + 0.8, rx: 1.4, color: 0xe2e8f0 },
            { x: 9.5, y: 15.0, z: rz + 0.4, rx: 1.0, color: 0x7dd3fc },
          ],
          { channel: CH_HARD, stepsPerSeg: 7 }
        );
      }
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 14,
        zEnd: 34,
        step: 4,
        yBaseFn: (_z, t) => 27.0 + t * 6.0,
        maxHeight: 5.5,
        baseRadius: 2.2,
        lateralOffset: 1.0,
        flankScutes: false,
        tiltZ: -1.8,
        baseHex: 0xe2e8f0,
        tipHex: 0x38bdf8,
        channel: CH_GLOW,
      });

      // Bone-armored skull crest, S-curved prehensile trunk & sweeping double-curved ancient frost tusks (+Z)!
      g.ellipsoid(midX, 28.5, 40.5, 6.8, 6.8, 5.2, 0xe2e8f0, CH_HARD);
      g.mirroredSet(Math.round(midX - 5.8), 29, 43, 0x38bdf8, CH_GLOW);
      g.mirroredSet(Math.round(midX - 5.8), 29, 42, 0x0f172a, CH_HARD);

      g.sculptSpine(
        [
          { x: midX, y: 25.0, z: 44.5, rx: 3.0, color: 0x475569 },
          { x: midX, y: 14.5, z: 48.5, rx: 2.2, color: 0x334155 },
          { x: midX, y: 6.5, z: 46.0, rx: 1.6, color: 0x1e293b },
          { x: midX, y: 8.5, z: 43.2, rx: 1.2, color: 0x94a3b8 },
        ],
        { channel: CH_BASE, stepsPerSeg: 8 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 4.8, y: 23.0, z: 43.5, rx: 2.4, color: 0xe2e8f0 },
          { x: 5.5, y: 15.5, z: 49.5, rx: 2.0, color: 0xf8fafc },
          { x: 6.5, y: 24.5, z: 55.2, rx: 1.4, color: 0x7dd3fc },
          { x: 9.5, y: 31.8, z: 54.0, rx: 0.85, color: 0x38bdf8 },
        ],
        { channel: CH_HARD, stepsPerSeg: 10 }
      );
      g.mirroredBox(9, 31, 53, 10, 33, 55, 0x38bdf8, CH_GLOW);
    },
  }),

  // 4. venomfog_plumeserpent — 毒雾飞羽蛇
  Object.freeze({
    id: 'c8_end_venomfog_plumeserpent',
    endgameSpeciesSlug: 'venomfog_plumeserpent',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'miasma_sinkhole_canopy',
    threatTier: 'S',
    name: '毒雾飞羽蛇',
    nameEn: 'Venomfog Plumed Serpent',
    lore: '盘踞雨林瘴气天坑的羽翼蛇龙亚种，振羽散播紫绿腐毒浓雾，趁其昂首吸气鼓喉瞬间火矢射穿颈腹可取剧毒囊。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.062,
    gridDims: [48, 40, 50],
    exactBounds: { min: { x: -0.868, y: 0, z: -0.775 }, max: { x: 0.868, y: 1.55, z: 0.775 } },
    declaredPrimitives: 23,
    declaredVertices: 6976,
    declaredDrawCalls: 3,
    weaknessDamageType: 'fire_piercing',
    primaryStratumIndex: 4,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'subspecies', 'endgame', 'venomfog_plumeserpent', 'plumed_serpent'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // Grounded S-coiled emerald-violet serpent base rearing into tall winged neck!
      g.sculptSpine(
        [
          { x: 32.0, y: 2.5, z: 8.5, rx: 2.0 },
          { x: 12.5, y: 3.4, z: 10.0, rx: 3.6 },
          { x: 10.5, y: 3.6, z: 26.0, rx: 4.0 },
          { x: 34.5, y: 3.8, z: 27.5, rx: 4.2 },
          { x: midX, y: 12.5, z: 27.0, rx: 3.8 },
          { x: midX, y: 23.5, z: 31.5, rx: 3.4 },
          { x: midX, y: 30.5, z: 34.5, rx: 3.0 },
        ],
        {
          channel: CH_BASE,
          stepsPerSeg: 10,
          colorFn: (_t, _x, y) => (y <= 1.8 ? 0xa7f3d0 : y >= 22 ? 0x10b981 : 0x065f46),
        }
      );

      // Multi-tiered 1-voxel thin violet-emerald feathered wings (`sculptMirroredMembrane`)!
      const sh = { x: midX - 2.8, y: 23.5, z: 30.5 };
      const wingApex = { x: 3.0, y: 33.5, z: 27.0 };
      const wingMid = { x: 2.5, y: 21.5, z: 20.5 };
      const wingLow = { x: midX - 3.2, y: 15.0, z: 25.5 };
      g.sculptMirroredMembrane(sh, wingApex, wingMid, {
        color: 0x7e22ce,
        edgeColor: 0x34d399,
        channel: CH_HARD,
        thickness: 1,
        steps: 22,
      });
      g.sculptMirroredMembrane(sh, wingMid, wingLow, {
        color: 0x581c87,
        edgeColor: 0x10b981,
        channel: CH_HARD,
        thickness: 1,
        steps: 18,
      });
      g.sculptMirroredSpine(
        [
          { ...sh, rx: 1.4, color: 0x10b981 },
          { ...wingApex, rx: 1.0, color: 0x34d399 },
        ],
        { channel: CH_GLOW, stepsPerSeg: 8 }
      );

      // Distended glowing magenta throat poison sac + fanged plumed serpent skull
      g.ellipsoid(midX, 24.5, 36.2, 3.6, 3.8, 3.4, 0xd946ef, CH_GLOW);
      g.sculptTaperedBeastSkull({
        cx: midX,
        y: 30.2,
        zBack: 34.5,
        length: 10.5,
        halfW: 3.4,
        height: 3.8,
        skullHex: 0x064e3b,
        snoutHex: 0x10b981,
        jawHex: 0xa7f3d0,
        fangHex: 0xfafaf9,
        eyeHex: 0xfef08a,
        jawDrop: 1.4,
      });
      // Swept violet-magenta feathered head crown
      g.sculptMirroredSpine(
        [
          { x: midX - 1.6, y: 33.8, z: 36.5, rx: 1.1 },
          { x: midX - 4.2, y: 38.2, z: 31.0, rx: 0.65 },
        ],
        { color: 0xe879f9, channel: CH_GLOW, stepsPerSeg: 6 }
      );
    },
  }),

  // 5. prismhorn_monocular — 晶角独目兽
  Object.freeze({
    id: 'c8_end_prismhorn_monocular',
    endgameSpeciesSlug: 'prismhorn_monocular',
    variantClassification: 'abyssal_apex',
    habitatBiome: 'refraction_quartz_abyss',
    threatTier: 'SS',
    name: '晶角独目兽',
    nameEn: 'Prismhorn Monocular Beast',
    lore: '栖息深层折光晶洞的四足重甲异兽，额心巨型复眼借头顶棱晶角聚光灼敌，趁晶角过热暗淡时钝击可断折光角。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.06,
    gridDims: [42, 42, 50],
    exactBounds: { min: { x: -0.54, y: 0, z: -0.87 }, max: { x: 0.54, y: 1.56, z: 0.87 } },
    declaredPrimitives: 76,
    declaredVertices: 6652,
    declaredDrawCalls: 3,
    weaknessDamageType: 'bludgeoning_thunder',
    primaryStratumIndex: 5,
    dietCategory: 'lithovore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'subspecies', 'endgame', 'prismhorn_monocular', 'prism_quadruped'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSubspeciesQuadrupedChassis(g, {
        legX: 9,
        hindZ: 12,
        foreZ: 29,
        torsoY0: 10,
        torsoY1: 23,
        torsoZ0: 10,
        torsoZ1: 33,
        headY0: 16,
        headY1: 26,
        headLen: 10.0,
        headHalfW: 4.4,
        jawDrop: 1.1,
        footPadR: 2.1,
        footHex: 0x1e1b4b,
        limbHex: 0x312e81,
        hideHex: 0x3730a3,
        bellyHex: 0xc7d2fe,
        backHex: 0x1e1b4b,
        snoutHex: 0x4338ca,
        eyeHex: 0xfef08a,
        isClawed: true,
        monocular: true,
      });

      // Single giant faceted golden-cyan monocular organ centered in armored forehead brow socket!
      g.ellipsoid(midX, 22.8, 41.5, 3.4, 3.2, 2.2, 0x1e1b4b, CH_HARD);
      g.ellipsoid(midX, 22.8, 42.6, 2.4, 2.3, 1.4, 0xfacc15, CH_GLOW);
      g.box(Math.round(midX), 22, 43, Math.round(midX + 1), 23, 44, 0x0f172a, CH_HARD);

      // Towering 3-pronged cyan-violet refraction prism horn above the cyclops eye!
      g.sculptSpine(
        [
          { x: midX, y: 25.5, z: 38.5, rx: 2.6, color: 0x0891b2 },
          { x: midX, y: 33.5, z: 41.2, rx: 1.9, color: 0x22d3ee },
          { x: midX, y: 40.2, z: 43.5, rx: 0.85, color: 0xcffafe },
        ],
        { channel: CH_GLOW, stepsPerSeg: 8 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 2.6, y: 25.0, z: 38.0, rx: 1.6, color: 0x7e22ce },
          { x: midX - 6.2, y: 33.0, z: 39.5, rx: 0.8, color: 0xd8b4fe },
        ],
        { channel: CH_HARD, stepsPerSeg: 6 }
      );

      // Staggered prism dorsal spires & crystal-spiked tail
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 13,
        zEnd: 31,
        step: 4,
        yBase: 22.8,
        maxHeight: 5.4,
        baseRadius: 2.0,
        lateralOffset: 1.5,
        flankOffset: 5.2,
        tiltZ: -1.6,
        baseHex: 0x4338ca,
        midHex: 0x06b6d4,
        tipHex: 0xa5f3fc,
        channel: CH_HARD,
      });
      g.sculptSpine(
        [
          { x: midX, y: 18.0, z: 10.0, rx: 2.4, color: 0x312e81 },
          { x: midX, y: 15.0, z: 2.5, rx: 1.6, color: 0x22d3ee },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );
    },
  }),

  // 6. embermane_flamelion — 烬鬃炎狮兽
  Object.freeze({
    id: 'c8_end_embermane_flamelion',
    endgameSpeciesSlug: 'embermane_flamelion',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'cinder_ash_caldera',
    threatTier: 'S',
    name: '烬鬃炎狮兽',
    nameEn: 'Embermane Flame-Crag Lion',
    lore: '适应火山灰原的赤黑山狮亚种，颈肩金红火鬃甩动即撒出爆燃火星，水弹浇灭鬃焰后连斩颈侧可削下燃火鬃。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [40, 38, 50],
    exactBounds: { min: { x: -0.42, y: 0, z: -0.812 }, max: { x: 0.42, y: 1.344, z: 0.812 } },
    declaredPrimitives: 66,
    declaredVertices: 6000,
    declaredDrawCalls: 3,
    weaknessDamageType: 'water_slashing',
    primaryStratumIndex: 6,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'subspecies', 'endgame', 'embermane_flamelion', 'flame_lion'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSubspeciesQuadrupedChassis(g, {
        legX: 9,
        hindZ: 11,
        foreZ: 29,
        torsoY0: 10,
        torsoY1: 21,
        torsoZ0: 9,
        torsoZ1: 32,
        headY0: 19,
        headY1: 26,
        headLen: 10.0,
        headHalfW: 4.0,
        jawDrop: 1.5,
        footPadR: 2.0,
        footHex: 0x18181b,
        limbHex: 0x450a0a,
        hideHex: 0x7f1d1d,
        bellyHex: 0x27272a,
        backHex: 0x18181b,
        snoutHex: 0x991b1b,
        eyeHex: 0xfef08a,
        isClawed: true,
      });

      // Blazing crimson-gold layered flame-mane ruff & swept cinder plumes!
      g.ellipsoid(midX, 22.8, 31.0, 8.6, 8.0, 5.8, (_ix, iy) =>
        iy >= 27 ? 0xfacc15 : iy <= 17 ? 0x9a3412 : 0xea580c,
      CH_HARD);

      for (const [qx, qy, qz, isGlow] of [
        [midX - 12.0, 26.5, 27.5, true],
        [midX - 10.5, 31.0, 29.0, false],
        [midX - 6.8, 35.2, 27.5, true],
        [midX - 2.8, 36.0, 26.5, true],
        [midX - 9.8, 19.5, 26.2, false],
      ]) {
        g.sculptMirroredSpine(
          [
            { x: midX - 4.5, y: 23.0, z: 30.8, rx: 1.7 },
            { x: qx, y: qy, z: qz, rx: 0.7 },
          ],
          {
            color: isGlow ? 0xfef08a : 0xf97316,
            channel: isGlow ? CH_GLOW : CH_HARD,
            stepsPerSeg: 6,
          }
        );
      }

      // S-curved cinder whip tail ending in blazing flame brush
      g.sculptSpine(
        [
          { x: midX, y: 18.5, z: 9.0, rx: 1.5, color: 0x450a0a },
          { x: midX, y: 24.0, z: 4.2, rx: 1.3, color: 0xea580c },
          { x: midX, y: 29.5, z: 2.0, rx: 2.2, color: 0xfacc15 },
        ],
        { channel: CH_GLOW, stepsPerSeg: 8 }
      );
    },
  }),

  // 7. silvercrest_galehawk — 银冠裂风鹰
  Object.freeze({
    id: 'c8_end_silvercrest_galehawk',
    endgameSpeciesSlug: 'silvercrest_galehawk',
    variantClassification: 'elder_deviant',
    habitatBiome: 'stratosphere_ice_ridge',
    threatTier: 'S',
    name: '银冠裂风鹰',
    nameEn: 'Silvercrest Gale-Rift Hawk',
    lore: '筑巢极高雪峰风口的高阶猛禽，银白顶冠与主翼翎可劈出真空风刃，借闪光致盲坠地翻滚时可斩获破风翎。',
    category: 'creature',
    rigCategory: 'avian',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.06,
    gridDims: [52, 38, 48],
    exactBounds: { min: { x: -0.96, y: 0, z: -0.75 }, max: { x: 0.96, y: 1.44, z: 0.75 } },
    declaredPrimitives: 58,
    declaredVertices: 6908,
    declaredDrawCalls: 3,
    weaknessDamageType: 'thunder_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'silvercrest_galehawk', 'gale_raptor'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSubspeciesWingedWyvernChassis(g, {
        chestZ: 22,
        headLen: 8.8,
        clawHex: 0xd97706,
        limbHex: 0x475569,
        hideHex: 0x94a3b8,
        bellyHex: 0xf8fafc,
        backHex: 0x334155,
        jawHex: 0xfacc15,
        sparHex: 0xf8fafc,
        membraneHex: 0xcbd5e1,
        membraneEdgeHex: 0x38bdf8,
        membraneCh: CH_HARD,
        eyeHex: 0x38bdf8,
      });

      // Tall swept Veinsilver-white aero blade crest & twin-forked swallowtail wind-cutter tail!
      g.sculptSpine(
        [
          { x: midX, y: 27.0, z: 34.5, rx: 1.4, color: 0xe2e8f0 },
          { x: midX, y: 35.8, z: 26.5, rx: 0.75, color: 0xf8fafc },
        ],
        { channel: CH_GLOW, stepsPerSeg: 8 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 2.2, y: 26.2, z: 33.5, rx: 1.0 },
          { x: midX - 4.8, y: 31.5, z: 27.5, rx: 0.65 },
        ],
        { color: 0x38bdf8, channel: CH_GLOW, stepsPerSeg: 6 }
      );
      g.sculptMirroredMembrane(
        { x: midX - 1.0, y: 11.5, z: 16.5 },
        { x: midX - 9.5, y: 9.8, z: 1.5 },
        { x: midX - 2.2, y: 9.5, z: 6.5 },
        { color: 0xe2e8f0, edgeColor: 0x38bdf8, channel: CH_HARD, thickness: 1, steps: 16 }
      );
    },
  }),

  // 8. abyssjaw_lanternwhale — 渊颚灯笼鲸
  Object.freeze({
    id: 'c8_end_abyssjaw_lanternwhale',
    endgameSpeciesSlug: 'abyssjaw_lanternwhale',
    variantClassification: 'abyssal_apex',
    habitatBiome: 'hadal_bioluminescent_trench',
    threatTier: 'SS',
    name: '渊颚灯笼鲸',
    nameEn: 'Abyssjaw Lantern Leviathan',
    lore: '潜游无光海渊裂谷的巨颚古鲸，下颌垂落数十根幽蓝发光触须诱捕猎物，雷枪麻痹下颚张口时可割取诱光须。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.068,
    gridDims: [48, 34, 58],
    sculptScale: 0.60,
    exactBounds: { min: { x: -0.85, y: 0, z: -1.156 }, max: { x: 0.85, y: 0.884, z: 1.156 } },
    declaredPrimitives: 28,
    declaredVertices: 5036,
    declaredDrawCalls: 3,
    weaknessDamageType: 'thunder_piercing',
    primaryStratumIndex: 5,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'subspecies', 'endgame', 'abyssjaw_lanternwhale', 'abyss_whale'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // Colossal fusiform abyssal whale fuselage tapering into horizontal tail flukes (-Z)
      g.sculptSpine(
        [
          { x: midX, y: 9.0, z: 6.0, rx: 2.4, ry: 2.0, rz: 2.2 },
          { x: midX, y: 10.0, z: 17.5, rx: 5.8, ry: 5.0, rz: 4.5 },
          { x: midX, y: 12.2, z: 31.0, rx: 8.6, ry: 7.4, rz: 6.0 },
          { x: midX, y: 13.5, z: 42.0, rx: 7.8, ry: 6.8, rz: 4.8 },
        ],
        {
          channel: CH_BASE,
          stepsPerSeg: 11,
          colorFn: (_t, _x, y) => (y <= 6.8 ? 0x334155 : y >= 16.5 ? 0x020617 : 0x0f172a),
        }
      );

      // Swept 1-voxel thin pectoral flippers & broad horizontal whale flukes!
      g.sculptMirroredMembrane(
        { x: midX - 7.0, y: 8.2, z: 35.0 },
        { x: 2.0, y: 2.2, z: 24.5 },
        { x: midX - 6.5, y: 6.8, z: 24.0 },
        { color: 0x1e293b, edgeColor: 0x38bdf8, channel: CH_HARD, thickness: 1, steps: 20 }
      );
      g.sculptMirroredMembrane(
        { x: midX, y: 9.0, z: 9.5 },
        { x: 5.5, y: 9.5, z: 1.5 },
        { x: midX, y: 8.8, z: 3.5 },
        { color: 0x1e1b4b, edgeColor: 0x22d3ee, channel: CH_HARD, thickness: 1, steps: 16 }
      );

      // Cavernous agape leviathan upper & lower jaws (+Z) + draping bioluminescent lure barbels!
      g.sculptTaperedBeastSkull({
        cx: midX,
        y: 13.2,
        zBack: 41.5,
        length: 13.5,
        halfW: 6.6,
        height: 6.8,
        skullHex: 0x0f172a,
        snoutHex: 0x1e1b4b,
        jawHex: 0x1e293b,
        fangHex: 0xf8fafc,
        eyeHex: 0x38bdf8,
        jawDrop: 2.6,
        fangZFracs: [0.30, 0.48, 0.66, 0.82],
      });

      for (const [bx, bz] of [[midX - 4.2, 46.5], [midX - 1.8, 50.0], [midX, 52.0]]) {
        g.sculptMirroredSpine(
          [
            { x: bx, y: 9.5, z: bz, rx: 0.9, color: 0x0284c7 },
            { x: bx - 0.6, y: 1.5, z: bz + 1.2, rx: 0.7, color: 0x67e8f9 },
          ],
          { channel: CH_GLOW, stepsPerSeg: 7 }
        );
      }
      // Bioluminescent lateral photophore spots along flanks
      for (const pz of [22, 28, 34, 40]) {
        g.mirroredSet(Math.round(midX - 8.2), 12, pz, 0x22d3ee, CH_GLOW);
      }
    },
  }),

  // 9. jadeplate_pangolord — 翠甲穿山兽
  Object.freeze({
    id: 'c8_end_jadeplate_pangolord',
    endgameSpeciesSlug: 'jadeplate_pangolord',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'emerald_vein_karst',
    threatTier: 'S',
    name: '翠甲穿山兽',
    nameEn: 'Jadeplate Emerald Pangolord',
    lore: '啃食翡翠原石变异的巨型穿山甲兽，通体叠覆青翠晶化硬鳞，待其蜷滚撞岩弹开仰翻时重击肩背可撬落叠鳞片。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [38, 30, 54],
    exactBounds: { min: { x: -0.504, y: 0, z: -0.924 }, max: { x: 0.504, y: 0.896, z: 0.924 } },
    declaredPrimitives: 68,
    declaredVertices: 5760,
    declaredDrawCalls: 3,
    weaknessDamageType: 'bludgeoning_thunder',
    primaryStratumIndex: 3,
    dietCategory: 'lithovore',
    trophicTier: 4,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'subspecies', 'endgame', 'jadeplate_pangolord', 'jade_pangolin'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      g.sculptMirroredArticulatedLimb({
        hip: { x: 9.5, y: 8.8, z: 17.0, rx: 2.6, ry: 2.8, rz: 2.6 },
        knee: { x: 7.5, y: 5.0, z: 16.0, rx: 2.0, ry: 2.0, rz: 2.0 },
        ankle: { x: 7.5, y: 1.6, z: 17.2, rx: 1.8, ry: 1.5, rz: 1.8 },
        footX: 7.5,
        footZ: 17.8,
        upperHex: 0x064e3b,
        lowerHex: 0x065f46,
        footOpts: { padR: 2.0, padHex: 0x022c22, clawHex: 0xa7f3d0, toeOffsets: [-1.3, 0, 1.3], clawLen: 2.6 },
      });
      g.sculptMirroredArticulatedLimb({
        hip: { x: 9.0, y: 9.2, z: 33.0, rx: 2.8, ry: 3.0, rz: 2.8 },
        knee: { x: 6.2, y: 5.2, z: 34.0, rx: 2.2, ry: 2.2, rz: 2.2 },
        ankle: { x: 6.5, y: 1.8, z: 36.2, rx: 2.0, ry: 1.6, rz: 2.0 },
        footX: 6.5,
        footZ: 37.0,
        upperHex: 0x065f46,
        lowerHex: 0x047857,
        footOpts: { padR: 2.2, padHex: 0x022c22, clawHex: 0x6ee7b7, toeOffsets: [-1.6, 0, 1.6], clawLen: 4.8 },
      });

      // Imbricated emerald-jade crystalline scale dome & staggered glowing jade spires
      g.sculptSpine(
        [
          { x: midX, y: 8.8, z: 15.5, rx: 7.2, ry: 5.8, rz: 3.6 },
          { x: midX, y: 11.8, z: 25.5, rx: 8.8, ry: 7.6, rz: 5.2 },
          { x: midX, y: 10.2, z: 35.0, rx: 7.0, ry: 5.8, rz: 4.0 },
        ],
        {
          channel: CH_HARD,
          stepsPerSeg: 11,
          colorFn: (_t, _x, y, z) => {
            if (y <= 6.2) return 0xd1fae5;
            return Math.round(z) % 4 === 0 ? 0x34d399 : Math.round(z) % 2 === 0 ? 0x047857 : 0x10b981;
          },
        }
      );
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 16,
        zEnd: 35,
        step: 3,
        yBaseFn: (_z, t) => 15.2 + Math.sin(t * Math.PI) * 3.5,
        maxHeight: 4.5,
        baseRadius: 2.2,
        lateralOffset: 1.4,
        flankOffset: 5.8,
        tiltZ: -2.2,
        baseHex: 0x065f46,
        midHex: 0x10b981,
        tipHex: 0xa7f3d0,
        channel: CH_GLOW,
      });

      // Tapered snout (+Z) & heavy overlapping jade-plated tail (-Z)
      g.sculptSpine(
        [
          { x: midX, y: 9.2, z: 36.0, rx: 4.6, ry: 3.8, rz: 2.5, color: 0x047857 },
          { x: midX, y: 7.5, z: 44.0, rx: 2.6, ry: 2.2, rz: 2.2, color: 0x34d399 },
          { x: midX, y: 6.5, z: 50.0, rx: 1.4, ry: 1.3, rz: 1.5, color: 0xa7f3d0 },
        ],
        { channel: CH_BASE, stepsPerSeg: 8 }
      );
      g.mirroredSet(Math.round(midX - 3.4), 10, 40, 0xfef08a, CH_GLOW);
      g.sculptSpine(
        [
          { x: midX, y: 6.5, z: 14.5, rx: 5.8, ry: 4.0, rz: 2.5 },
          { x: midX, y: 3.8, z: 7.5, rx: 4.4, ry: 2.5, rz: 2.2 },
          { x: midX, y: 1.8, z: 1.8, rx: 2.8, ry: 1.5, rz: 1.6 },
        ],
        {
          channel: CH_HARD,
          stepsPerSeg: 8,
          colorFn: (_t, _x, _y, z) => (Math.round(z) % 3 === 0 ? 0x6ee7b7 : 0x065f46),
        }
      );
    },
  }),

  // 10. thunderhoof_violetstag — 雷蹄紫角鹿
  Object.freeze({
    id: 'c8_end_thunderhoof_violetstag',
    endgameSpeciesSlug: 'thunderhoof_violetstag',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'fulgurite_violet_steppe',
    threatTier: 'S',
    name: '雷蹄紫角鹿',
    nameEn: 'Thunderhoof Violet-Antler Stag',
    lore: '踏电疾驰于雷鸣荒原的紫毛古鹿亚种，踏蹄即在地面留存电弧，冰属性重击冻结前蹄后集中打头可折引雷角。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [40, 48, 48],
    exactBounds: { min: { x: -0.588, y: 0, z: -0.644 }, max: { x: 0.588, y: 1.68, z: 0.644 } },
    declaredPrimitives: 56,
    declaredVertices: 6052,
    declaredDrawCalls: 3,
    weaknessDamageType: 'ice_bludgeoning',
    primaryStratumIndex: 0,
    dietCategory: 'herbivore',
    trophicTier: 4,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'subspecies', 'endgame', 'thunderhoof_violetstag', 'thunder_stag'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSubspeciesQuadrupedChassis(g, {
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
        footHex: 0xfacc15,
        limbHex: 0x4c1d95,
        hideHex: 0x6b21a8,
        bellyHex: 0xf3e8ff,
        backHex: 0x3b0764,
        snoutHex: 0x9333ea,
        eyeHex: 0xfef08a,
        isClawed: false,
      });

      // Sparking cyan fulgurite fetlock spurs, lavender chest mane & violet-gold lightning-rod antler crown!
      for (const fz of [11, 28]) {
        g.sculptMirroredSpine(
          [
            { x: 11.2, y: 2.5, z: fz, rx: 1.0 },
            { x: 9.2, y: 5.5, z: fz - 2.2, rx: 0.6 },
          ],
          { color: 0x38bdf8, channel: CH_GLOW, stepsPerSeg: 5 }
        );
      }
      g.sculptSpine(
        [
          { x: midX, y: 14.0, z: 30.5, rx: 4.4, color: 0xd8b4fe },
          { x: midX, y: 22.0, z: 33.5, rx: 3.4, color: 0xf3e8ff },
        ],
        { channel: CH_BASE, stepsPerSeg: 7 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 2.2, y: 31.0, z: 35.2, rx: 1.5, color: 0x9333ea },
          { x: midX - 7.8, y: 36.5, z: 33.0, rx: 1.3, color: 0xc084fc },
          { x: midX - 13.5, y: 42.0, z: 29.5, rx: 1.0, color: 0xfacc15 },
          { x: midX - 15.8, y: 46.2, z: 31.5, rx: 0.65, color: 0xfef08a },
        ],
        { channel: CH_HARD, stepsPerSeg: 9 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 5.5, y: 34.5, z: 34.2, rx: 1.0 },
          { x: midX - 7.0, y: 38.5, z: 39.5, rx: 0.6 },
        ],
        { color: 0xfacc15, channel: CH_GLOW, stepsPerSeg: 6 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 10.5, y: 39.2, z: 31.0, rx: 1.0 },
          { x: midX - 11.2, y: 45.8, z: 35.2, rx: 0.6 },
        ],
        { color: 0x38bdf8, channel: CH_GLOW, stepsPerSeg: 6 }
      );
    },
  }),

  // 11. obsidian_magmaape — 黑曜熔拳猿
  Object.freeze({
    id: 'c8_end_obsidian_magmaape',
    endgameSpeciesSlug: 'obsidian_magmaape',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'basalt_lava_chasm',
    threatTier: 'SS',
    name: '黑曜熔拳猿',
    nameEn: 'Obsidian Magma-Fist Ape',
    lore: '横行火山熔岩洞的暴烈巨猿亚种，双臂裹满冷却黑曜石与赤红岩浆，冰刃急冻脆化拳壳后猛击前臂可碎黑曜甲。',
    category: 'creature',
    rigCategory: 'biped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.058,
    gridDims: [44, 38, 40],
    exactBounds: { min: { x: -0.754, y: 0, z: -0.493 }, max: { x: 0.754, y: 1.334, z: 0.493 } },
    declaredPrimitives: 48,
    declaredVertices: 6736,
    declaredDrawCalls: 3,
    weaknessDamageType: 'ice_bludgeoning',
    primaryStratumIndex: 6,
    dietCategory: 'omnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'obsidian_magmaape', 'magma_ape'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      g.sculptMirroredArticulatedLimb({
        hip: { x: midX - 5.5, y: 12.5, z: 13.0, rx: 3.0, ry: 3.2, rz: 3.0 },
        knee: { x: midX - 7.0, y: 7.5, z: 15.0, rx: 2.4, ry: 2.4, rz: 2.4 },
        ankle: { x: midX - 6.5, y: 1.8, z: 13.2, rx: 2.2, ry: 1.8, rz: 2.4 },
        footX: midX - 6.5,
        footZ: 14.0,
        upperHex: 0x27272a,
        lowerHex: 0x18181b,
        footOpts: { padR: 2.3, padHex: 0x09090b, clawHex: 0x52525b, toeOffsets: [-1.4, 0, 1.4], clawLen: 2.0, dewclaw: false },
      });

      g.sculptSpine(
        [
          { x: midX, y: 13.0, z: 12.5, rx: 6.2, ry: 5.0, rz: 4.5 },
          { x: midX, y: 19.5, z: 19.0, rx: 8.4, ry: 6.5, rz: 5.5 },
          { x: midX, y: 25.2, z: 23.5, rx: 8.8, ry: 6.0, rz: 4.8 },
        ],
        {
          channel: CH_BASE,
          stepsPerSeg: 9,
          colorFn: (_t, x, y, z) => (z >= 24 && Math.abs(x - midX) <= 4.5 && y >= 17 && y <= 24 ? 0x7f1d1d : 0x27272a),
        }
      );

      // Colossal obsidian-armored knuckle-walking arms & magma-fissured fists grounded at y = 0!
      g.sculptMirroredSpine(
        [
          { x: midX - 9.2, y: 24.8, z: 23.0, rx: 3.8, color: 0x27272a },
          { x: 5.8, y: 15.5, z: 24.5, rx: 3.5, color: 0x18181b },
          { x: 6.2, y: 5.5, z: 28.5, rx: 4.0, color: 0x09090b },
        ],
        { channel: CH_HARD, stepsPerSeg: 9 }
      );
      g.mirroredEllipsoid(6.2, 3.8, 29.2, 4.4, 4.0, 4.4, (_ix, iy, iz) =>
        (iy + iz) % 4 === 0 ? 0xea580c : 0x09090b,
      CH_HARD);
      g.mirroredBox(3, 0, 26, 9, 1, 32, 0x09090b, CH_HARD);
      for (const kz of [27, 29, 31]) {
        g.sculptMirroredSpine(
          [
            { x: 4.5, y: 4.8, z: kz, rx: 1.2 },
            { x: 2.0, y: 7.0, z: kz + 1.5, rx: 0.65 },
          ],
          { color: 0xf97316, channel: CH_GLOW, stepsPerSeg: 4 }
        );
      }

      // Blazing magma-plume shoulder mane & roaring fanged volcanic ape skull
      g.sculptMirroredSpine(
        [
          { x: midX - 8.5, y: 27.5, z: 22.0, rx: 2.2 },
          { x: midX - 13.8, y: 34.0, z: 18.0, rx: 0.85 },
        ],
        { color: 0xf97316, channel: CH_GLOW, stepsPerSeg: 6 }
      );
      g.sculptTaperedBeastSkull({
        cx: midX,
        y: 28.2,
        zBack: 23.5,
        length: 9.2,
        halfW: 4.2,
        height: 5.4,
        skullHex: 0x18181b,
        snoutHex: 0x27272a,
        jawHex: 0x09090b,
        fangHex: 0xfef08a,
        eyeHex: 0xfacc15,
        jawDrop: 1.5,
      });
    },
  }),

  // 12. quicksand_goldmantis — 流沙金镰虫
  Object.freeze({
    id: 'c8_end_quicksand_goldmantis',
    endgameSpeciesSlug: 'quicksand_goldmantis',
    variantClassification: 'elder_deviant',
    habitatBiome: 'sunken_gold_erg',
    threatTier: 'S',
    name: '流沙金镰虫',
    nameEn: 'Quicksand Gold-Scythe Mantis',
    lore: '潜伏大漠流沙漩涡底部的金壳巨虫，挥舞灿金锯齿双镰掀起沙暴，音爆震出沙面翻仰时重斩前肢可断锯齿刃。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [40, 42, 48],
    exactBounds: { min: { x: -0.644, y: 0, z: -0.812 }, max: { x: 0.644, y: 1.4, z: 0.812 } },
    declaredPrimitives: 21,
    declaredVertices: 5692,
    declaredDrawCalls: 3,
    weaknessDamageType: 'ice_sonic_slashing',
    primaryStratumIndex: 3,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'quicksand_goldmantis', 'gold_mantis'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      for (const [lz, zOff] of [[12, -3.5], [23, 1.5]]) {
        g.sculptMirroredSpine(
          [
            { x: midX - 3.2, y: 11.5, z: lz, rx: 1.5, color: 0xb45309 },
            { x: 6.0, y: 14.5, z: lz + zOff * 0.5, rx: 1.3, color: 0xd97706 },
            { x: 2.8, y: 5.5, z: lz + zOff, rx: 1.0, color: 0x78350f },
            { x: 2.2, y: 0.3, z: lz + zOff * 1.1, rx: 0.75, color: 0x451a03 },
          ],
          { channel: CH_HARD, stepsPerSeg: 8 }
        );
        g.mirroredSet(2, 0, Math.round(lz + zOff * 1.1), 0x451a03, CH_HARD);
      }

      // Segmented burnished-gold abdomen + 1-voxel thin golden-amber elytra wings!
      g.sculptSpine(
        [
          { x: midX, y: 12.2, z: 4.5, rx: 2.2, ry: 1.8, rz: 2.2, color: 0x92400e },
          { x: midX, y: 13.2, z: 14.5, rx: 5.4, ry: 3.5, rz: 4.2, color: 0xd97706 },
          { x: midX, y: 12.6, z: 25.5, rx: 3.5, ry: 2.8, rz: 3.0, color: 0xb45309 },
        ],
        { channel: CH_BASE, stepsPerSeg: 9 }
      );
      g.sculptMirroredMembrane(
        { x: midX - 1.5, y: 15.5, z: 25.0 },
        { x: 6.0, y: 19.5, z: 11.0 },
        { x: midX - 1.0, y: 14.2, z: 2.5 },
        { color: 0xfacc15, edgeColor: 0xf59e0b, channel: CH_HARD, thickness: 1, steps: 20 }
      );

      // Tall armored golden prothorax + triangular head with glowing cyan compound eyes
      g.sculptSpine(
        [
          { x: midX, y: 13.2, z: 26.0, rx: 2.6, color: 0xb45309 },
          { x: midX, y: 23.5, z: 29.0, rx: 2.1, color: 0xd97706 },
          { x: midX, y: 33.8, z: 32.0, rx: 2.4, color: 0xf59e0b },
        ],
        { channel: CH_BASE, stepsPerSeg: 9 }
      );
      g.ellipsoid(midX, 36.0, 34.5, 4.5, 3.2, 2.6, 0xf59e0b, CH_HARD);
      g.mirroredEllipsoid(midX - 4.4, 36.8, 35.0, 1.6, 2.0, 1.6, 0x38bdf8, CH_GLOW);

      // Twin burnished-gold serrated raptorial scythes (+Z)
      g.sculptMirroredSpine(
        [
          { x: midX - 2.4, y: 30.8, z: 31.2, rx: 1.6, color: 0xb45309 },
          { x: midX - 7.0, y: 24.5, z: 35.5, rx: 1.8, color: 0xd97706 },
          { x: midX - 6.0, y: 29.5, z: 42.2, rx: 1.7, color: 0xf59e0b },
        ],
        { channel: CH_BASE, stepsPerSeg: 7 }
      );
      g.sculptMirroredMembrane(
        { x: midX - 6.0, y: 29.8, z: 42.4 },
        { x: midX - 5.8, y: 20.0, z: 46.2 },
        { x: midX - 5.8, y: 14.5, z: 38.5 },
        { color: 0xfacc15, edgeColor: 0xfef9c3, channel: CH_HARD, thickness: 1, steps: 16 }
      );
      g.mirroredBox(Math.round(midX - 6.0), 18, 45, Math.round(midX - 6.0), 25, 46, 0xfef9c3, CH_GLOW);
    },
  }),

  // 13. rimefeather_nightstrigid — 凝霜夜枭兽
  Object.freeze({
    id: 'c8_end_rimefeather_nightstrigid',
    endgameSpeciesSlug: 'rimefeather_nightstrigid',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'polar_night_taiga',
    threatTier: 'S',
    name: '凝霜夜枭兽',
    nameEn: 'Rimefeather Night-Strigid Beast',
    lore: '极夜寒林无声滑翔的冰霜枭兽亚种，翅缘绒羽可冻结空气消弭声响，火炬灼烧翼肩融去霜层后可剥落无声羽。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.056,
    gridDims: [42, 36, 44],
    exactBounds: { min: { x: -0.7, y: 0, z: -0.672 }, max: { x: 0.7, y: 1.232, z: 0.672 } },
    declaredPrimitives: 58,
    declaredVertices: 7548,
    declaredDrawCalls: 3,
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 5,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'subspecies', 'endgame', 'rimefeather_nightstrigid', 'frost_strigid'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSubspeciesQuadrupedChassis(g, {
        legX: 10,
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
        footHex: 0x0f172a,
        limbHex: 0x334155,
        hideHex: 0x1e293b,
        bellyHex: 0xe2e8f0,
        backHex: 0x0f172a,
        snoutHex: 0x475569,
        eyeHex: 0x38bdf8,
        isClawed: true,
      });

      // Pale hoarfrost strigid facial feather disc, hooked ice-black beak, glowing frost ear-plumes & silent rime-wings!
      g.ellipsoid(midX, 24.0, 35.8, 5.5, 4.6, 2.0, (ix, iy) =>
        Math.hypot(ix - midX, iy - 24.0) > 3.9 ? 0x334155 : 0xf1f5f9,
      CH_BASE);
      g.mirroredSet(Math.round(midX - 2.4), 24, 38, 0x38bdf8, CH_GLOW);
      g.mirroredSet(Math.round(midX - 1.5), 24, 38, 0x020617, CH_HARD);

      g.sculptSpine(
        [
          { x: midX, y: 23.0, z: 37.0, rx: 1.8, color: 0x1e293b },
          { x: midX, y: 19.4, z: 40.5, rx: 0.65, color: 0x020617 },
        ],
        { channel: CH_HARD, stepsPerSeg: 6 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 3.6, y: 27.5, z: 35.0, rx: 1.3 },
          { x: midX - 7.2, y: 33.2, z: 31.5, rx: 0.75 },
        ],
        { color: 0x7dd3fc, channel: CH_GLOW, stepsPerSeg: 6 }
      );
      g.sculptMirroredMembrane(
        { x: 9.5, y: 22.0, z: 28.5 },
        { x: 1.8, y: 16.0, z: 19.0 },
        { x: 8.0, y: 9.5, z: 11.5 },
        { color: 0xcbd5e1, edgeColor: 0xe0f2fe, channel: CH_HARD, thickness: 1, steps: 20 }
      );
      g.sculptMirroredMembrane(
        { x: 9.0, y: 22.5, z: 25.5 },
        { x: 1.5, y: 20.0, z: 13.5 },
        { x: 7.5, y: 12.5, z: 9.0 },
        { color: 0xe2e8f0, edgeColor: 0x38bdf8, channel: CH_GLOW, thickness: 1, steps: 18 }
      );
    },
  }),

  // 14. starfall_prismdrake — 星陨晶脊龙
  Object.freeze({
    id: 'c8_end_starfall_prismdrake',
    endgameSpeciesSlug: 'starfall_prismdrake',
    variantClassification: 'abyssal_apex',
    habitatBiome: 'starfall_crater_leyline',
    threatTier: 'SSS',
    name: '星陨晶脊龙',
    nameEn: 'Starfall Prism-Spine Drake',
    lore: '盘踞陨石坑晶化地脉的高阶古龙种，背脊星蓝晶簇蓄满魔素光流，趁其喷吐光束后力竭倒伏时敲击胸腔取龙晶核。',
    category: 'creature',
    rigCategory: 'biped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.068,
    gridDims: [54, 40, 56],
    sculptScale: 0.60,
    exactBounds: { min: { x: -1.088, y: 0, z: -0.986 }, max: { x: 1.088, y: 1.496, z: 0.986 } },
    declaredPrimitives: 77,
    declaredVertices: 7524,
    declaredDrawCalls: 3,
    weaknessDamageType: 'bludgeoning_dragon',
    primaryStratumIndex: 5,
    dietCategory: 'mana_parasite',
    trophicTier: 5,
    circadianHabit: 'mana_tide_cycle',
    tags: ['monster', 'subspecies', 'endgame', 'starfall_prismdrake', 'starfall_drake'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSubspeciesWingedWyvernChassis(g, {
        chestZ: 26,
        headLen: 10.5,
        clawHex: 0x1e1b4b,
        limbHex: 0x1e293b,
        hideHex: 0x0f172a,
        bellyHex: 0x818cf8,
        backHex: 0x312e81,
        jawHex: 0xc7d2fe,
        sparHex: 0x6366f1,
        membraneHex: 0x1d4ed8,
        membraneEdgeHex: 0x38bdf8,
        membraneCh: CH_HARD,
        eyeHex: 0xfef08a,
      });

      // Exposed radiant starfall chest mana-core furnace + towering starfall prism dorsal spires + crystal tail mace!
      g.ellipsoid(midX, 16.5, 29.8, 2.8, 3.2, 2.4, (_ix, iy) => (iy >= 17 ? 0xf0abfc : 0x38bdf8), CH_GLOW);
      g.sculptMirroredSpine(
        [
          { x: midX - 2.4, y: 26.8, z: 38.2, rx: 1.5, color: 0x6366f1 },
          { x: midX - 5.6, y: 34.8, z: 31.5, rx: 0.75, color: 0xa5f3fc },
        ],
        { channel: CH_GLOW, stepsPerSeg: 8 }
      );
      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 19,
        zEnd: 35,
        step: 3,
        yBaseFn: (_z, t) => 16.0 + t * 8.0,
        maxHeight: 6.5,
        baseRadius: 1.7,
        lateralOffset: 1.0,
        flankOffset: 4.5,
        tiltZ: -2.0,
        baseHex: 0x4f46e5,
        midHex: 0x38bdf8,
        tipHex: 0xf0abfc,
        channel: CH_GLOW,
      });
      g.sculptSpine(
        [
          { x: midX, y: 11.2, z: 20.5, rx: 3.4, color: 0x1e1b4b },
          { x: midX - 1.0, y: 8.2, z: 12.0, rx: 2.4, color: 0x312e81 },
          { x: midX, y: 7.0, z: 4.5, rx: 2.0, color: 0x4f46e5 },
        ],
        { channel: CH_BASE, stepsPerSeg: 9 }
      );
      g.ellipsoid(midX, 7.5, 3.8, 4.2, 3.6, 3.4, (_ix, iy) => (iy >= 9 ? 0xf0abfc : 0x38bdf8), CH_GLOW);
    },
  }),

  // 15. blackmire_polyboa — 黑沼多头蟒
  Object.freeze({
    id: 'c8_end_blackmire_polyboa',
    endgameSpeciesSlug: 'blackmire_polyboa',
    variantClassification: 'elder_deviant',
    habitatBiome: 'tar_bog_abyssal_fen',
    threatTier: 'SS',
    name: '黑沼多头蟒',
    nameEn: 'Blackmire Multi-Headed Boa',
    lore: '腐殖黑沼深处演化出三首颈躯的剧毒巨蟒，表皮受伤会迅速分泌黑胶愈合，火油封住伤口再生后剥取黑沼再生皮。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.062,
    gridDims: [48, 38, 48],
    exactBounds: { min: { x: -0.744, y: 0, z: -0.744 }, max: { x: 0.744, y: 1.488, z: 0.744 } },
    declaredPrimitives: 49,
    declaredVertices: 6908,
    declaredDrawCalls: 3,
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 4,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'subspecies', 'endgame', 'blackmire_polyboa', 'multihead_serpent'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      // Heavy grounded black-tar & emerald constrictor coils at y = 0..7
      g.sculptSpine(
        [
          { x: 34.0, y: 3.0, z: 9.0, rx: 2.2 },
          { x: 12.0, y: 3.6, z: 9.5, rx: 4.0 },
          { x: 9.0, y: 3.8, z: 24.0, rx: 4.2 },
          { x: 13.5, y: 4.0, z: 35.0, rx: 4.4 },
          { x: 34.5, y: 4.0, z: 34.5, rx: 4.4 },
          { x: 38.0, y: 4.2, z: 21.0, rx: 4.2 },
          { x: mid, y: 9.5, z: 24.0, rx: 5.0 },
        ],
        {
          channel: CH_BASE,
          stepsPerSeg: 10,
          colorFn: (_t, _x, y, z) => (y <= 2.0 ? 0x14532d : Math.round(z) % 4 === 0 ? 0x166534 : 0x18181b),
        }
      );

      // Central trunk bifurcating into THREE distinct S-curved fanged serpent necks & heads (+Z)!
      // Center Alpha Head (emerald venom crest)
      g.sculptSpine(
        [
          { x: mid, y: 10.0, z: 24.5, rx: 3.8, color: 0x14532d },
          { x: mid, y: 21.0, z: 26.5, rx: 3.2, color: 0x18181b },
          { x: mid, y: 29.5, z: 31.5, rx: 2.9, color: 0x14532d },
        ],
        { channel: CH_BASE, stepsPerSeg: 8 }
      );
      g.sculptTaperedBeastSkull({
        cx: mid,
        y: 29.2,
        zBack: 31.5,
        length: 10.5,
        halfW: 3.4,
        height: 3.8,
        skullHex: 0x18181b,
        snoutHex: 0x166534,
        jawHex: 0x14532d,
        fangHex: 0xfafaf9,
        eyeHex: 0x4ade80,
        jawDrop: 1.5,
      });
      g.sculptStaggeredDorsalPlates({
        cx: mid,
        zStart: 27,
        zEnd: 35,
        step: 3,
        yBase: 32.0,
        maxHeight: 3.5,
        baseRadius: 1.2,
        lateralOffset: 0.4,
        flankScutes: false,
        tiltZ: -1.4,
        baseHex: 0x15803d,
        tipHex: 0x4ade80,
        channel: CH_GLOW,
      });

      // Left & Right Flanking Heads (violet miasma crests)
      g.sculptMirroredSpine(
        [
          { x: mid - 3.0, y: 10.0, z: 24.5, rx: 3.2, color: 0x18181b },
          { x: 10.5, y: 17.5, z: 26.5, rx: 2.7, color: 0x27272a },
          { x: 9.5, y: 23.5, z: 31.0, rx: 2.5, color: 0x166534 },
        ],
        { channel: CH_BASE, stepsPerSeg: 8 }
      );
      for (const hx of [9.5, g.nx - 1 - 9.5]) {
        g.sculptTaperedBeastSkull({
          cx: hx,
          y: 23.2,
          zBack: 31.0,
          length: 9.2,
          halfW: 3.0,
          height: 3.4,
          skullHex: 0x27272a,
          snoutHex: 0x18181b,
          jawHex: 0x3f3f46,
          fangHex: 0xfafaf9,
          eyeHex: 0xa855f7,
          jawDrop: 1.3,
        });
      }
      g.sculptMirroredSpine(
        [
          { x: 9.5, y: 26.5, z: 33.0, rx: 1.1 },
          { x: 7.8, y: 29.5, z: 29.5, rx: 0.65 },
        ],
        { color: 0xc084fc, channel: CH_GLOW, stepsPerSeg: 5 }
      );
    },
  }),

  // 16. galewing_dunefish — 飓翼沙海鳐
  // Note: `id` includes 'fish', so `check-asset-craft.mjs` enforces `voxelSizeMeters <= 0.018`
  // and `maxLongestDimM <= 0.85`, while our resculpt keeps >= 2,600v & <= 4,500v!
  Object.freeze({
    id: 'c8_end_galewing_dunefish',
    endgameSpeciesSlug: 'galewing_dunefish',
    variantClassification: 'elemental_subspecies',
    habitatBiome: 'tempest_dune_basin',
    threatTier: 'S',
    name: '飓翼沙海鳐',
    nameEn: 'Galewing Dune-Glider Ray',
    lore: '乘热砂风暴贴地滑翔的宽翼沙鳐亚种，两侧浮空胸鳍排布风囊气孔，投网坠地后连续劈砍翼缘即可切下浮空鳍。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.018,
    gridDims: [52, 24, 52],
    sculptScale: 0.68,
    exactBounds: { min: { x: -0.288, y: 0, z: -0.306 }, max: { x: 0.288, y: 0.18, z: 0.306 } },
    declaredPrimitives: 28,
    declaredVertices: 4024,
    declaredDrawCalls: 3,
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 0,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'subspecies', 'endgame', 'galewing_dunefish', 'sand_manta'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // Sleek fusiform sand-ray fuselage resting on ventral sand-sled keel + long whip stinger tail (-Z)!
      g.sculptSpine(
        [
          { x: midX, y: 4.5, z: 2.0, rx: 1.0, ry: 1.0, rz: 1.5 },
          { x: midX, y: 5.2, z: 14.0, rx: 2.4, ry: 2.0, rz: 2.5 },
          { x: midX, y: 6.2, z: 27.5, rx: 7.2, ry: 4.4, rz: 6.5 },
          { x: midX, y: 6.8, z: 40.5, rx: 5.8, ry: 3.6, rz: 4.2 },
        ],
        {
          channel: CH_BASE,
          stepsPerSeg: 11,
          colorFn: (_t, _x, y) => (y <= 3.5 ? 0xfef3c7 : y >= 9.0 ? 0x92400e : 0xd97706),
        }
      );

      // Wide sweeping diamond 1-voxel thin manta-ray pectoral wings with turquoise aero-vent tips!
      g.sculptMirroredMembrane(
        { x: midX - 5.0, y: 7.2, z: 41.5 },
        { x: 2.0, y: 9.5, z: 27.5 },
        { x: midX - 3.5, y: 5.8, z: 15.5 },
        { color: 0xf59e0b, edgeColor: 0x2dd4bf, channel: CH_HARD, thickness: 1, steps: 26 }
      );
      // Glowing aero-levitation vent slits across wings
      for (const vz of [24, 28, 32]) {
        g.sculptMirroredSpine(
          [
            { x: 9.5, y: 8.2, z: vz, rx: 0.75 },
            { x: 5.5, y: 9.0, z: vz - 1.0, rx: 0.65 },
          ],
          { color: 0x5eead4, channel: CH_GLOW, stepsPerSeg: 4 }
        );
      }

      // Forward cephalic wind-scoop lobes (+Z), dual-tone eyes & dorsal aero-fin spires
      g.sculptMirroredSpine(
        [
          { x: midX - 4.2, y: 7.0, z: 41.0, rx: 1.8, color: 0xd97706 },
          { x: midX - 5.5, y: 8.5, z: 48.5, rx: 1.0, color: 0xfacc15 },
        ],
        { channel: CH_HARD, stepsPerSeg: 6 }
      );
      g.mirroredSet(Math.round(midX - 5.4), 9, 43, 0x38bdf8, CH_GLOW);
      g.mirroredSet(Math.round(midX - 5.4), 9, 42, 0x0f172a, CH_HARD);

      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 18,
        zEnd: 38,
        step: 4,
        yBase: 9.8,
        maxHeight: 4.2,
        baseRadius: 1.4,
        lateralOffset: 0.5,
        flankScutes: false,
        tiltZ: -1.6,
        baseHex: 0x78350f,
        tipHex: 0x5eead4,
        channel: CH_GLOW,
      });
    },
  }),
]);
