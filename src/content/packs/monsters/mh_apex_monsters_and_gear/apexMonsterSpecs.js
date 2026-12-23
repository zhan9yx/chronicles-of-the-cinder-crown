/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/apexMonsterSpecs.js
 * V2 High-Craft Resculpt of 16 Apex Hunting Monsters across 5 Extreme Ecological Zones
 * (`pack_c7_mh_apex_monsters_and_gear`, `craftTier: 'v2_sculpted'`, `hasBakedAO: true`).
 *
 * Strictly 1:1:1 linked with `apexPartSpecs.js` and `apexGearSpecs.js` via `apexFamilySlug`.
 * Every monster is sculpted at 0.058-0.072m resolution using `sculptTaperedSpine`,
 * `sculptThinMembrane` (1-voxel wing membranes/fins/frills), articulated reverse-jointed or
 * bent limbs with multi-toed claws, open fanged jaws, nostrils, dual-tone glowing eyes,
 * and backward-sweeping curved horns/crests, calibrated cleanly into 4,500-7,850 LOD0 vertices.
 */

import {
  CH_BASE,
  CH_GLOW,
  CH_HARD,
  anatomicalColorFn,
  countershadePaint,
  createV3ApexRig,
  dualTonePaint,
  qPaint,
} from './apexVoxelMesher.js';
import { axialProfile, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { motionDNA } from '../../../../core/creature_motion/CreatureMotionDNA.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

/**
 * Digitigrade reverse-jointed theropod/wyvern hindlimbs:
 * hip -> forward knee -> backward-elevated hock/ankle -> tarsus -> 3 splayed hooked talons + rear dewclaw.
 */
function sculptTheropodHindlegs(g, cfg) {
  const mx = g.midX;
  const hipX = mx - (cfg.hipOffsetX ?? 2);
  const limbX = mx - (cfg.limbOffsetX ?? 4);
  const hipY = cfg.hipY ?? 14;
  const hipZ = cfg.hipZ ?? 34;

  g.symSpine(
    [
      { x: hipX, y: hipY, z: hipZ, rx: cfg.thighR ?? 1.15, ry: (cfg.thighR ?? 1.15) + 0.1, rz: (cfg.thighR ?? 1.15) + 0.1 },
      { x: limbX, y: Math.round(hipY * 0.65), z: hipZ + 3, rx: cfg.kneeR ?? 0.95, ry: cfg.kneeR ?? 1.0, rz: cfg.kneeR ?? 1.0 },
      { x: limbX, y: Math.max(4, Math.round(hipY * 0.34)), z: hipZ - 2, rx: 0.86, ry: 0.88, rz: 0.88 },
      { x: limbX, y: 1.1, z: hipZ + 1, rx: 0.9, ry: 0.86, rz: 1.0 },
    ],
    {
      ch: CH_BASE,
      stepsPerSeg: 8,
      colorFn: (_x, y) => (y < 4 ? cfg.lowerLegHex : cfg.upperLegHex),
    }
  );

  for (const [dx, dz] of [[-2, 3], [0, 4], [2, 3]]) {
    g.line6(
      limbX,
      1,
      hipZ + 2,
      limbX + dx,
      0,
      hipZ + 2 + dz,
      (t) => (t > 0.5 ? cfg.clawHex : cfg.toeScaleHex ?? cfg.lowerLegHex),
      CH_HARD,
      true
    );
  }
  g.line6(limbX, 2, hipZ, limbX, 1, hipZ - 2, cfg.clawHex, CH_HARD, true);
}

/**
 * Articulated bent quadruped limbs (shoulder/hip -> elbow/stifle -> ankle -> 3-clawed/hoofed paw).
 */
function sculptBentQuadrupedLegs(g, cfg) {
  const mx = g.midX;
  const rootX = mx - (cfg.rootOffsetX ?? Math.max(2, (cfg.offsetX ?? 4) - 2));
  const lx = mx - (cfg.offsetX ?? 4);

  g.symSpine(
    [
      { x: rootX, y: cfg.hipY, z: cfg.hindZ, rx: cfg.upperR, ry: cfg.upperR + 0.1, rz: cfg.upperR + 0.1 },
      { x: lx, y: Math.round(cfg.hipY * 0.62), z: cfg.hindZ + 2, rx: cfg.midR, ry: cfg.midR, rz: cfg.midR },
      { x: lx, y: Math.max(3, Math.round(cfg.hipY * 0.30)), z: cfg.hindZ - 2, rx: cfg.lowerR, ry: cfg.lowerR, rz: cfg.lowerR },
      { x: lx, y: 1.1, z: cfg.hindZ, rx: cfg.pawR, ry: 0.88, rz: cfg.pawR + 0.15 },
    ],
    { ch: CH_BASE, stepsPerSeg: 7, colorFn: (_x, y) => (y < 4 ? cfg.shankHex : cfg.thighHex) }
  );

  g.symSpine(
    [
      { x: rootX, y: cfg.shoulderY, z: cfg.foreZ, rx: cfg.upperR, ry: cfg.upperR + 0.12, rz: cfg.upperR + 0.1 },
      { x: lx, y: Math.round(cfg.shoulderY * 0.58), z: cfg.foreZ - 2, rx: cfg.midR, ry: cfg.midR, rz: cfg.midR },
      { x: lx, y: Math.max(3, Math.round(cfg.shoulderY * 0.28)), z: cfg.foreZ + 1, rx: cfg.lowerR, ry: cfg.lowerR, rz: cfg.lowerR },
      { x: lx, y: 1.1, z: cfg.foreZ + 1, rx: cfg.pawR, ry: 0.88, rz: cfg.pawR + 0.15 },
    ],
    { ch: CH_BASE, stepsPerSeg: 7, colorFn: (_x, y) => (y < 4 ? cfg.shankHex : cfg.thighHex) }
  );

  for (const baseZ of [cfg.hindZ, cfg.foreZ + 1]) {
    for (const [dx, dz] of [[-1, 2], [0, 3], [1, 2]]) {
      g.line6(lx, 1, baseZ + 1, lx + dx, 0, baseZ + 1 + dz, cfg.clawHex, CH_HARD, true);
    }
  }
}

/**
 * Open-jawed apex skull with upper cranium, nostrils, dual-tone glowing eyes,
 * angled lower mandible, and interlocking upper & lower fangs.
 */
function sculptApexOpenJaws(g, cfg) {
  const mx = g.midX;
  const { yBase, zBase, lenZ = 9, headR = 1.5 } = cfg;

  g.spine(
    [
      { x: mx, y: yBase, z: zBase, rx: headR, ry: headR * 0.9, rz: headR },
      { x: mx, y: yBase, z: zBase + Math.round(lenZ * 0.55), rx: headR * 0.76, ry: headR * 0.68, rz: headR * 0.8 },
      { x: mx, y: yBase - 0.2, z: zBase + lenZ, rx: Math.max(0.88, headR * 0.56), ry: 0.85, rz: 1.0 },
    ],
    {
      ch: CH_BASE,
      stepsPerSeg: 7,
      colorFn: (_x, _y, _z, _t, _dx, dy) => (dy > 0.2 ? cfg.dorsalHex : cfg.snoutHex),
    }
  );

  g.spine(
    [
      { x: mx, y: yBase - 1.8, z: zBase + 1, rx: Math.max(0.92, headR * 0.66), ry: 0.85, rz: 1.1 },
      { x: mx, y: yBase - 2.8, z: zBase + Math.round(lenZ * 0.55), rx: Math.max(0.85, headR * 0.54), ry: 0.8, rz: 1.0 },
      { x: mx, y: yBase - 3.2, z: zBase + lenZ - 1, rx: 0.82, ry: 0.75, rz: 0.85 },
    ],
    { ch: CH_HARD, stepsPerSeg: 6, color: cfg.jawHex }
  );

  const fangHex = cfg.fangHex ?? 0xf8fafc;
  for (const dz of [Math.round(lenZ * 0.45), Math.round(lenZ * 0.75), lenZ - 1]) {
    g.symSet(mx - 1, Math.round(yBase - 1), zBase + dz, fangHex, CH_HARD);
  }
  for (const dz of [Math.round(lenZ * 0.58), lenZ - 2]) {
    g.symSet(mx - 1, Math.round(yBase - 2), zBase + dz, fangHex, CH_HARD);
  }
  g.symSet(mx - 1, Math.round(yBase + 1), zBase + lenZ - 1, 0x0f172a, CH_HARD);

  if (cfg.hasEyes !== false) {
    const ex = mx - Math.max(2, Math.round(headR + 0.3));
    const ey = Math.round(yBase);
    const ez = zBase + 2;
    g.symSet(ex, ey, ez, 0x0f172a, CH_HARD);
    g.symSet(ex, ey, ez + 1, cfg.eyeIrisHex ?? 0xfacc15, CH_GLOW);
    g.symSet(ex, ey, ez + 2, cfg.eyePupilHex ?? 0xfef9c3, CH_GLOW);
  }
}

export const APEX_MONSTER_SPECS = Object.freeze([
  // =========================================================================
  // 1. 雪原冻土家族 (tundra_permafrost — 3 Apex Monsters)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_icecrown_mammoth',
    eyeSocketStyle: 'optionB_recessed',
    expectedEyeCount: 2,
    apexFamilySlug: 'icecrown_mammoth',
    habitatZone: 'tundra_permafrost',
    threatTier: 'S',
    name: '冰冠猛犸兽',
    nameEn: 'Icecrown Tundra Mammoth',
    lore: '巡行极北永冻冰原的巨型长毛猛犸，踏步扬起雪幕前兆，头顶凝结冰晶王冠，钝器重击上颌可折断冻长牙。',
    category: 'creature',
    rigCategory: 'colossus',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.036,
    gridDims: [43, 46, 69],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.612, y: 0, z: -2.16 }), max: Object.freeze({ x: 0.612, y: 2.448, z: 2.16 }) }),
    declaredPrimitives: 148,
    declaredVertices: 7900,
    weaknessDamageType: 'fire_bludgeoning',
    primaryStratumIndex: 5,
    dietCategory: 'herbivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'tundra_permafrost', 'icecrown_mammoth', 'mammoth'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 12, z: 7,  rx: 0.85, ry: 0.88, rz: 1.0 },
          { x: mx, y: 16, z: 16, rx: 2.0,  ry: 2.2,  rz: 2.2 },
          { x: mx, y: 18, z: 26, rx: 2.5,  ry: 2.8,  rz: 2.6 },
          { x: mx, y: 21, z: 36, rx: 2.8,  ry: 3.1,  rz: 2.7 },
          { x: mx, y: 23, z: 44, rx: 2.2,  ry: 2.5,  rz: 2.3 },
          { x: mx, y: 21, z: 50, rx: 2.0,  ry: 2.2,  rz: 2.2 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 9,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x7c5333,
            flankHex: 0x54361f,
            bellyHex: 0x2e1b0e,
          }),
        }
      );

      sculptBentQuadrupedLegs(g, {
        rootOffsetX: 2,
        offsetX: 5,
        hipY: 15,
        shoulderY: 17,
        hindZ: 17,
        foreZ: 36,
        upperR: 1.15,
        midR: 1.0,
        lowerR: 0.9,
        pawR: 1.0,
        thighHex: 0x54361f,
        shankHex: 0x3b2414,
        clawHex: 0x334155,
      });

      g.spine(
        [
          { x: mx, y: 20, z: 51, rx: 1.2,  ry: 1.25, rz: 1.2 },
          { x: mx, y: 14, z: 55, rx: 1.0,  ry: 1.0,  rz: 1.05 },
          { x: mx, y: 7,  z: 56, rx: 0.88, ry: 0.88, rz: 0.92 },
          { x: mx, y: 4,  z: 59, rx: 0.85, ry: 0.85, rz: 0.88 },
          { x: mx, y: 6,  z: 62, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_BASE, stepsPerSeg: 7, colorFn: (_x, y) => (y < 8 ? 0x3b2414 : 0x54361f) }
      );
      g.symSet(mx - 1, 6, 63, 0x0f172a, CH_HARD);
      g.symSet(mx - 2, 22, 50, 0x0f172a, CH_HARD);
      g.symSet(mx - 2, 22, 51, 0xfacc15, CH_GLOW);
      g.symSet(mx - 2, 22, 52, 0xfef9c3, CH_GLOW);

      g.spine(
        [
          { x: mx, y: 23, z: 49, rx: 1.05, ry: 1.05, rz: 1.05 },
          { x: mx, y: 34, z: 44, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 7, colorFn: (_x, _y, _z, t) => (t > 0.55 ? 0xe0f2fe : 0x38bdf8) }
      );
      g.symSpine(
        [
          { x: mx - 1, y: 22, z: 48, rx: 0.92, ry: 0.92, rz: 0.92 },
          { x: mx - 5, y: 31, z: 43, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 6, color: 0x7dd3fc }
      );

      // Twin colossal sweeping permafrost ivory tusks deeply rooted inside upper jaw!
      g.symSpine(
        [
          { x: mx,     y: 21, z: 50, rx: 1.1,  ry: 1.1,  rz: 1.1 },
          { x: mx - 5, y: 15, z: 56, rx: 0.98, ry: 0.98, rz: 1.0 },
          { x: mx - 8, y: 17, z: 62, rx: 0.92, ry: 0.92, rz: 0.95 },
          { x: mx - 7, y: 24, z: 65, rx: 0.88, ry: 0.88, rz: 0.9 },
        ],
        { ch: CH_HARD, stepsPerSeg: 14, colorFn: (_x, _y, _z, t) => (t > 0.7 ? 0xbae6fd : 0xf1f5f9) }
      );
      g.line6(mx - 7, 24, 65, mx - 6, 27, 64, 0x38bdf8, CH_GLOW, true);

    },
  }),

  Object.freeze({
    id: 'c7_apex_frostwing_icedrake',
    apexFamilySlug: 'frostwing_icedrake',
    habitatZone: 'tundra_permafrost',
    threatTier: 'S',
    name: '霜翼冰脊龙',
    nameEn: 'Frostwing Glacial Icedrake',
    lore: '盘踞冰川裂隙高崖，振翅蓄寒时双翼会析出白霜结晶，俯冲吐息后翼骨短暂僵硬，火刃猛斩最易撕裂霜翼膜。',
    category: 'creature',
    rigCategory: 'biped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.072,
    gridDims: [95, 48, 75],
    bounds: Object.freeze({ min: Object.freeze({ x: -3.348, y: 0, z: -2.448 }), max: Object.freeze({ x: 3.348, y: 3.168, z: 2.448 }) }),
    declaredPrimitives: 156,
    declaredVertices: 7900,
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 5,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'tundra_permafrost', 'frostwing_icedrake', 'icedrake'],
    sculpt(g) {
      const mx = g.midX;
      // 1. S-curved whip tail -> athletic pelvis -> deep keeled draconic chest -> sinuous S-curved neck
      g.spine(
        [
          { x: mx, y: 10, z: 4,  rx: 0.82, ry: 0.82, rz: 0.95 },
          { x: mx, y: 9,  z: 15, rx: 0.88, ry: 0.86, rz: 1.15 },
          { x: mx, y: 11, z: 26, rx: 1.05, ry: 1.0,  rz: 1.3 },
          { x: mx, y: 14, z: 36, rx: 1.35, ry: 1.4,  rz: 1.5 },
          { x: mx, y: 18, z: 44, rx: 1.6,  ry: 1.65, rz: 1.7 },
          { x: mx, y: 21, z: 51, rx: 1.25, ry: 1.3,  rz: 1.35 },
          { x: mx, y: 26, z: 57, rx: 1.15, ry: 1.2,  rz: 1.25 },
          { x: mx, y: 31, z: 62, rx: 1.15, ry: 1.2,  rz: 1.25 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 13,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x1b2d48,
            flankHex: 0x3b5b7e,
            bellyHex: 0xdbeafe,
          }),
        }
      );

      // 2. Digitigrade reverse-jointed theropod hindlimbs with 3 splayed hooked talons + rear dewclaw
      sculptTheropodHindlegs(g, {
        hipOffsetX: 2,
        limbOffsetX: 4,
        hipY: 14,
        hipZ: 36,
        thighR: 1.0,
        kneeR: 0.88,
        upperLegHex: 0x2c4663,
        lowerLegHex: 0x1b2d48,
        toeScaleHex: 0x94a3b8,
        clawHex: 0x0f172a,
      });

      // 3. Open-jawed draconic skull, interlocking fangs, nostrils, dual-tone glowing eyes & swept bifurcated glacial horns
      sculptApexOpenJaws(g, {
        yBase: 31,
        zBase: 61,
        lenZ: 9,
        headR: 1.3,
        dorsalHex: 0x1b2d48,
        snoutHex: 0x3b5b7e,
        jawHex: 0xcbd5e1,
        fangHex: 0xf8fafc,
        eyeIrisHex: 0xfacc15,
        eyePupilHex: 0xfef9c3,
      });
      g.symSpine(
        [
          { x: mx,     y: 31, z: 62, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx - 3, y: 36, z: 57, rx: 0.88, ry: 0.88, rz: 0.88 },
        ],
        { ch: CH_HARD, stepsPerSeg: 7, color: 0x94a3b8 }
      );
      g.line6(mx - 3, 36, 57, mx - 6, 43, 50, (t) => (t > 0.4 ? 0xe0f2fe : 0xbae6fd), CH_HARD, true);
      g.line6(mx - 3, 36, 57, mx - 7, 39, 54, 0x38bdf8, CH_GLOW, true);

      // 4. Jagged dorsal glacial crystal spines & 1-voxel ice-halberd tail fan
      for (let i = 0; i < 3; i += 1) {
        const tz = 22 + i * 11;
        const ty = 12 + i * 4;
        g.line6(mx, ty, tz, mx, ty + 4, tz - 2, (t) => (t > 0.5 ? 0xe0f2fe : 0x38bdf8), CH_GLOW, false);
      }
      g.symMembrane(
        { x: mx, y: 10, z: 10 },
        { x: mx - 5, y: 10, z: 4 },
        { x: mx, y: 10, z: 3 },
        { ch: CH_GLOW, thickness: 1, color: 0x38bdf8, edgeColor: 0x38bdf8 }
      );

      // 5. Colossal 6.70m-wingspan 1-voxel-thin stretched frost membranes + radiating wing-finger skeleton!
      const yW = 20;
      const shoulder = { x: mx - 1, y: yW, z: 46 };
      const wrist = { x: mx - 20, y: yW, z: 49 };
      const tip1 = { x: 1, y: yW, z: 37 };
      const tip2 = { x: 12, y: yW, z: 30 };
      const tip3 = { x: 26, y: yW, z: 31 };
      const flank = { x: mx - 1, y: yW, z: 38 };

      g.symMembrane(shoulder, wrist, flank, { ch: CH_GLOW, thickness: 1, color: 0x7dd3fc, edgeColor: 0x7dd3fc });
      g.symMembrane(wrist, tip3, flank, { ch: CH_GLOW, thickness: 1, color: 0x38bdf8, edgeColor: 0x38bdf8 });
      g.symMembrane(wrist, tip2, tip3, { ch: CH_GLOW, thickness: 1, color: 0x38bdf8, edgeColor: 0x38bdf8 });
      g.symMembrane(wrist, tip1, tip2, { ch: CH_GLOW, thickness: 1, color: 0x38bdf8, edgeColor: 0x38bdf8 });

      // Sleek leading wing-arm bone spar + carpal ice-hook thumb claw + 3 radiating frost-bone wing fingers
      g.line6(shoulder.x, yW, shoulder.z, wrist.x, yW, wrist.z, 0x94a3b8, CH_HARD, true);
      g.line6(wrist.x, yW + 1, wrist.z, wrist.x - 1, yW + 3, wrist.z + 2, 0xe0f2fe, CH_HARD, true);
      g.line6(wrist.x, yW, wrist.z, tip1.x, yW, tip1.z, 0xe0f2fe, CH_GLOW, true);
    },
  }),

  Object.freeze({
    id: 'c7_apex_avalanche_sabertooth',
    apexFamilySlug: 'avalanche_sabertooth',
    habitatZone: 'tundra_permafrost',
    threatTier: 'A',
    name: '雪崩剑齿豹',
    nameEn: 'Avalanche Sabertooth Panther',
    lore: '伏击于高山积雪陡坡，低伏抖耳即连环飞扑前兆，扑空咬入冻土瞬间双牙卡滞，趁机猛击吻侧可敲断寒霜牙。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.058,
    gridDims: [39, 36, 65],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.435, y: 0, z: -1.711 }), max: Object.freeze({ x: 0.435, y: 1.45, z: 1.711 }) }),
    declaredPrimitives: 138,
    declaredVertices: 7600,
    weaknessDamageType: 'fire_bludgeoning',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'apex', 'tundra_permafrost', 'avalanche_sabertooth', 'sabertooth'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 12, z: 3,  rx: 0.85, ry: 0.85, rz: 1.1 },
          { x: mx, y: 9,  z: 13, rx: 0.95, ry: 0.95, rz: 1.4 },
          { x: mx, y: 15, z: 23, rx: 2.3,  ry: 2.4,  rz: 2.4 },
          { x: mx, y: 14, z: 34, rx: 2.1,  ry: 2.2,  rz: 2.3 },
          { x: mx, y: 16, z: 44, rx: 2.7,  ry: 2.9,  rz: 2.7 },
          { x: mx, y: 19, z: 51, rx: 2.0,  ry: 2.1,  rz: 2.0 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 10,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x64748b,
            flankHex: 0xcbd5e1,
            bellyHex: 0xf8fafc,
          }),
        }
      );

      sculptBentQuadrupedLegs(g, {
        rootOffsetX: 2,
        offsetX: 6,
        hipY: 15,
        shoulderY: 16,
        hindZ: 23,
        foreZ: 43,
        upperR: 1.25,
        midR: 1.05,
        lowerR: 0.92,
        pawR: 1.0,
        thighHex: 0xcbd5e1,
        shankHex: 0x94a3b8,
        clawHex: 0x1e293b,
      });

      sculptApexOpenJaws(g, {
        yBase: 20,
        zBase: 51,
        lenZ: 9,
        headR: 1.8,
        dorsalHex: 0x64748b,
        snoutHex: 0xe2e8f0,
        jawHex: 0xcbd5e1,
        fangHex: 0xf8fafc,
        eyeIrisHex: 0x38bdf8,
        eyePupilHex: 0xe0f2fe,
      });
      g.line6(mx - 2, 22, 52, mx - 4, 25, 49, 0x475569, CH_BASE, true);
      g.symSpine(
        [
          { x: mx - 1.4, y: 19, z: 58, rx: 0.88, ry: 0.88, rz: 0.88 },
          { x: mx - 1.5, y: 13, z: 59, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 6, color: 0xe0f2fe }
      );
      g.line6(mx - 2, 13, 59, mx - 2, 9, 57, 0x38bdf8, CH_GLOW, true);

      g.symSpine(
        [
          { x: mx - 2, y: 18, z: 44, rx: 0.9, ry: 0.9, rz: 1.0 },
          { x: mx - 5, y: 24, z: 40, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 6, color: 0x7dd3fc }
      );
      for (const zs of [26, 33, 40]) {
        g.line6(mx, 17, zs, mx, 20, zs - 2, 0x38bdf8, CH_GLOW, false);
      }
    },
  }),

  // =========================================================================
  // 2. 大漠黄沙家族 (great_sand_sea — 3 Apex Monsters)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_sandstorm_hornwhale',
    apexFamilySlug: 'sandstorm_hornwhale',
    habitatZone: 'great_sand_sea',
    threatTier: 'SS',
    name: '沙暴角鲸兽',
    nameEn: 'Sandstorm Dune Hornwhale',
    lore: '游弋于大漠流沙海的陆行巨鲸，喷吐沙柱预示破沙冲撞，额前螺旋巨角刺入岩壁卡死时重击角根即可折断。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.072,
    gridDims: [79, 38, 87],
    bounds: Object.freeze({ min: Object.freeze({ x: -2.556, y: 0, z: -3.024 }), max: Object.freeze({ x: 2.556, y: 1.008, z: 3.024 }) }),
    declaredPrimitives: 146,
    declaredVertices: 7200,
    weaknessDamageType: 'ice_sonic_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'omnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'great_sand_sea', 'sandstorm_hornwhale', 'sand_whale'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 7,  z: 7,  rx: 1.1, ry: 1.0, rz: 1.5 },
          { x: mx, y: 7,  z: 18, rx: 1.9, ry: 1.8, rz: 2.2 },
          { x: mx, y: 8,  z: 31, rx: 3.2, ry: 3.1, rz: 3.2 },
          { x: mx, y: 9,  z: 45, rx: 4.2, ry: 4.4, rz: 4.0 },
          { x: mx, y: 9,  z: 58, rx: 3.8, ry: 3.9, rz: 3.6 },
          { x: mx, y: 8,  z: 67, rx: 2.6, ry: 2.5, rz: 2.6 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 12,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x78350f,
            flankHex: 0xb45309,
            bellyHex: 0xfde68a,
          }),
        }
      );

      g.symMembrane(
        { x: mx - 2, y: 6, z: 53 },
        { x: 4, y: 6, z: 38 },
        { x: mx - 2, y: 6, z: 41 },
        { ch: CH_BASE, thickness: 1, color: 0x92400e, edgeColor: 0x92400e }
      );
      g.symSpine(
        [
          { x: mx - 2, y: 6, z: 53, rx: 1.1, ry: 1.0, rz: 1.1 },
          { x: 5, y: 6, z: 39, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 14, color: 0x78350f }
      );
      g.symMembrane(
        { x: mx, y: 7, z: 11 },
        { x: mx - 14, y: 7, z: 2 },
        { x: mx, y: 7, z: 6 },
        { ch: CH_HARD, thickness: 1, color: 0x78350f, edgeColor: 0x78350f }
      );

      g.spine(
        [
          { x: mx, y: 5, z: 61, rx: 2.2, ry: 1.0, rz: 2.0 },
          { x: mx, y: 4, z: 68, rx: 1.4, ry: 0.85, rz: 1.4 },
        ],
        { ch: CH_HARD, stepsPerSeg: 6, color: 0xfde68a }
      );
      g.symSet(mx - 4, 9, 61, 0x0f172a, CH_HARD);
      g.symSet(mx - 4, 9, 62, 0x38bdf8, CH_GLOW);
      g.symSet(mx - 4, 9, 63, 0xe0f2fe, CH_GLOW);
      g.ellipsoid(mx, 13, 54, 1.4, 1.2, 1.8, 0xfacc15, CH_GLOW);
      for (const zd of [26, 34, 42, 50]) {
        g.line6(mx, 12, zd, mx, 16, zd - 2, (t) => (t > 0.5 ? 0xf59e0b : 0x78350f), CH_HARD, false);
      }

      g.spine(
        [
          { x: mx, y: 9,  z: 66, rx: 1.9, ry: 1.9, rz: 1.9 },
          { x: mx, y: 12, z: 74, rx: 1.35, ry: 1.35, rz: 1.4 },
          { x: mx, y: 15, z: 81, rx: 0.9, ry: 0.9, rz: 1.0 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 12,
          colorFn: (_x, _y, z) => (z % 3 === 0 ? 0xfacc15 : 0xd97706),
        }
      );
      g.line6(mx, 15, 81, mx, 17, 85, 0xfef08a, CH_GLOW, false);
    },
  }),

  Object.freeze({
    id: 'c7_apex_goldplate_scorpking',
    apexFamilySlug: 'goldplate_scorpking',
    habitatZone: 'great_sand_sea',
    threatTier: 'S',
    name: '金甲巨钳蝎',
    nameEn: 'Goldplate Desert Scorpking',
    lore: '霸占沙漠绿洲古废墟，高举双螯叩响金甲即砸地横扫前兆，雷属性锤击螯节脆弱铰链可卸下厚重鎏金螯。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.066,
    gridDims: [53, 44, 65],
    bounds: Object.freeze({ min: Object.freeze({ x: -1.023, y: 0, z: -1.848 }), max: Object.freeze({ x: 1.023, y: 2.442, z: 1.848 }) }),
    declaredPrimitives: 152,
    declaredVertices: 7800,
    weaknessDamageType: 'thunder_bludgeoning',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'apex', 'great_sand_sea', 'goldplate_scorpking', 'scorpion'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 8, z: 16, rx: 2.3, ry: 2.0, rz: 2.2 },
          { x: mx, y: 9, z: 26, rx: 3.6, ry: 2.8, rz: 3.0 },
          { x: mx, y: 9, z: 37, rx: 3.8, ry: 2.9, rz: 3.0 },
          { x: mx, y: 8, z: 45, rx: 2.9, ry: 2.3, rz: 2.5 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 9,
          colorFn: anatomicalColorFn({
            dorsalHex: 0xf59e0b,
            flankHex: 0xd97706,
            bellyHex: 0x78350f,
          }),
        }
      );

      for (const lz of [20, 27, 34, 41]) {
        g.symSpine(
          [
            { x: mx - 2, y: 8, z: lz, rx: 0.95, ry: 0.95, rz: 0.95 },
            { x: mx - 10, y: 11, z: lz, rx: 0.86, ry: 0.86, rz: 0.86 },
          ],
          { ch: CH_BASE, stepsPerSeg: 5, color: 0xb45309 }
        );
        g.line6(mx - 10, 11, lz, mx - 15, 0, lz + 1, (t) => (t > 0.6 ? 0x451a03 : 0xd97706), CH_HARD, true);
      }

      g.symSet(mx - 1, 9, 48, 0x78350f, CH_HARD);
      g.symSet(mx - 2, 10, 46, 0x38bdf8, CH_GLOW);
      g.symSet(mx - 1, 11, 45, 0xe0f2fe, CH_GLOW);

      g.symSpine(
        [
          { x: mx - 2, y: 8, z: 44, rx: 1.15, ry: 1.1, rz: 1.2 },
          { x: mx - 10, y: 9, z: 50, rx: 1.25, ry: 1.15, rz: 1.3 },
          { x: mx - 9, y: 10, z: 56, rx: 1.9, ry: 1.7, rz: 2.0 },
        ],
        { ch: CH_HARD, stepsPerSeg: 8, colorFn: (_x, _y, _z, t) => (t > 0.45 ? 0xf59e0b : 0xb45309) }
      );
      g.symSpine(
        [
          { x: mx - 9, y: 11, z: 57, rx: 1.0, ry: 0.86, rz: 1.1 },
          { x: mx - 7, y: 11, z: 62, rx: 0.85, ry: 0.85, rz: 0.88 },
        ],
        { ch: CH_HARD, stepsPerSeg: 5, color: 0xfacc15 }
      );
      g.symSpine(
        [
          { x: mx - 9, y: 9, z: 57, rx: 0.95, ry: 0.85, rz: 1.0 },
          { x: mx - 7, y: 8.5, z: 61, rx: 0.85, ry: 0.85, rz: 0.88 },
        ],
        { ch: CH_HARD, stepsPerSeg: 5, color: 0xd97706 }
      );
      g.symSet(mx - 8, 10, 60, 0xfef9c3, CH_GLOW);

      g.spine(
        [
          { x: mx, y: 9,  z: 16, rx: 1.5, ry: 1.5, rz: 1.5 },
          { x: mx, y: 17, z: 8,  rx: 1.3, ry: 1.3, rz: 1.3 },
          { x: mx, y: 27, z: 9,  rx: 1.15, ry: 1.15, rz: 1.15 },
          { x: mx, y: 34, z: 18, rx: 1.05, ry: 1.05, rz: 1.05 },
          { x: mx, y: 35, z: 29, rx: 1.15, ry: 1.15, rz: 1.2 },
        ],
        { ch: CH_HARD, stepsPerSeg: 9, color: 0xd97706 }
      );
      g.ellipsoid(mx, 34, 31, 1.5, 1.4, 1.8, 0xef4444, CH_GLOW);
      g.line6(mx, 33, 32, mx, 30, 36, 0xfef08a, CH_GLOW, false);
    },
  }),

  Object.freeze({
    id: 'c7_apex_redsand_frilldrake',
    apexFamilySlug: 'redsand_frilldrake',
    habitatZone: 'great_sand_sea',
    threatTier: 'A',
    name: '赤砂扇颈龙',
    nameEn: 'Redsand Frill-Necked Drake',
    lore: '疾奔于灼热红砂盆地，颈周宽大扇褶充血张开即喷吐热风前兆，冰箭射穿张开的扇骨脉络可完整剥取隔热褶。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.062,
    gridDims: [53, 40, 67],
    bounds: Object.freeze({ min: Object.freeze({ x: -1.395, y: 0, z: -1.86 }), max: Object.freeze({ x: 1.395, y: 2.17, z: 1.86 }) }),
    declaredPrimitives: 142,
    declaredVertices: 7600,
    weaknessDamageType: 'ice_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'great_sand_sea', 'redsand_frilldrake', 'frill_drake'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 7,  z: 3,  rx: 0.85, ry: 0.85, rz: 1.1 },
          { x: mx, y: 8,  z: 15, rx: 1.05, ry: 1.05, rz: 1.4 },
          { x: mx, y: 12, z: 26, rx: 1.9,  ry: 1.8,  rz: 2.0 },
          { x: mx, y: 13, z: 36, rx: 2.3,  ry: 2.2,  rz: 2.3 },
          { x: mx, y: 16, z: 45, rx: 1.9,  ry: 2.0,  rz: 1.9 },
          { x: mx, y: 21, z: 51, rx: 1.4,  ry: 1.5,  rz: 1.5 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 10,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x7c2d12,
            flankHex: 0xc2410c,
            bellyHex: 0xfed7aa,
          }),
        }
      );

      sculptBentQuadrupedLegs(g, {
        rootOffsetX: 2,
        offsetX: 5,
        hipY: 12,
        shoulderY: 14,
        hindZ: 26,
        foreZ: 43,
        upperR: 1.2,
        midR: 1.0,
        lowerR: 0.88,
        pawR: 0.95,
        thighHex: 0x9a3412,
        shankHex: 0x7c2d12,
        clawHex: 0x451a03,
      });

      sculptApexOpenJaws(g, {
        yBase: 22,
        zBase: 52,
        lenZ: 9,
        headR: 1.45,
        dorsalHex: 0x7c2d12,
        snoutHex: 0xc2410c,
        jawHex: 0xfed7aa,
        fangHex: 0xf8fafc,
        eyeIrisHex: 0xfacc15,
        eyePupilHex: 0xfef9c3,
      });

      const neckHub = { x: mx - 1, y: 21, z: 50 };
      const frillTop = { x: mx - 8, y: 34, z: 50 };
      const frillMid = { x: 4, y: 24, z: 50 };
      const frillLow = { x: mx - 11, y: 13, z: 50 };

      g.symMembrane(neckHub, frillTop, frillMid, {
        ch: CH_GLOW,
        thickness: 1,
        color: 0xef4444,
        edgeColor: 0xfacc15,
      });
      g.symMembrane(neckHub, frillMid, frillLow, {
        ch: CH_GLOW,
        thickness: 1,
        color: 0xf97316,
        edgeColor: 0xfacc15,
      });
      for (const tip of [frillTop, frillMid, frillLow]) {
        g.line6(neckHub.x, neckHub.y, neckHub.z, tip.x, tip.y, tip.z, 0xfef08a, CH_GLOW, true);
      }
    },
  }),

  // =========================================================================
  // 3. 深海怒潮家族 (abyssal_storm_sea — 3 Apex Monsters)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_riptide_seawyrm',
    apexFamilySlug: 'riptide_seawyrm',
    habitatZone: 'abyssal_storm_sea',
    threatTier: 'S',
    name: '怒潮海蛇龙',
    nameEn: 'Riptide Pelagic Seawyrm',
    lore: '盘绕外海暗礁漩涡兴风作浪，昂首卷起水墙前侧肋逆鳞会泛起青光，雷刃顺水流缺口连斩可剥落逆浪鳞。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.068,
    gridDims: [49, 52, 63],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.85, y: 0, z: -1.802 }), max: Object.freeze({ x: 0.85, y: 2.992, z: 1.802 }) }),
    declaredPrimitives: 146,
    declaredVertices: 7850,
    weaknessDamageType: 'thunder_slashing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'apex', 'abyssal_storm_sea', 'riptide_seawyrm', 'sea_serpent'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx + 8,  y: 3,  z: 9,  rx: 0.9,  ry: 0.9,  rz: 1.1 },
          { x: mx + 11, y: 3,  z: 22, rx: 1.35, ry: 1.3,  rz: 1.45 },
          { x: mx + 3,  y: 4,  z: 35, rx: 1.65, ry: 1.6,  rz: 1.7 },
          { x: mx - 9,  y: 5,  z: 31, rx: 1.8,  ry: 1.75, rz: 1.8 },
          { x: mx - 10, y: 11, z: 19, rx: 1.8,  ry: 1.8,  rz: 1.8 },
          { x: mx,      y: 19, z: 23, rx: 1.75, ry: 1.8,  rz: 1.75 },
          { x: mx,      y: 28, z: 34, rx: 1.7,  ry: 1.75, rz: 1.7 },
          { x: mx,      y: 36, z: 43, rx: 1.5,  ry: 1.6,  rz: 1.6 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 9,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x0c4a6e,
            flankHex: 0x0284c7,
            bellyHex: 0xe0f2fe,
          }),
        }
      );

      sculptApexOpenJaws(g, {
        yBase: 37,
        zBase: 44,
        lenZ: 10,
        headR: 1.6,
        dorsalHex: 0x0c4a6e,
        snoutHex: 0x0284c7,
        jawHex: 0xbae6fd,
        fangHex: 0xf8fafc,
        eyeIrisHex: 0x22d3ee,
        eyePupilHex: 0xfef9c3,
      });

      // Coplanar Z=42 flared sea-dragon gill-fin fans + coplanar X=mx dorsal & tail fins!
      g.symMembrane(
        { x: mx - 1, y: 36, z: 42 },
        { x: mx - 11, y: 45, z: 42 },
        { x: mx - 12, y: 32, z: 42 },
        { ch: CH_GLOW, thickness: 1, color: 0x22d3ee, edgeColor: 0xa5f3fc }
      );
      g.line6(mx - 1, 36, 42, mx - 11, 45, 42, 0xe0f2fe, CH_GLOW, true);

      g.membrane(
        { x: mx, y: 29, z: 33 },
        { x: mx, y: 38, z: 24 },
        { x: mx, y: 20, z: 24 },
        { ch: CH_GLOW, thickness: 1, color: 0x06b6d4, edgeColor: 0xa5f3fc }
      );
      g.membrane(
        { x: mx + 8, y: 3, z: 10 },
        { x: mx + 8, y: 10, z: 2 },
        { x: mx + 8, y: 2, z: 2 },
        { ch: CH_GLOW, thickness: 1, color: 0x22d3ee, edgeColor: 0xa5f3fc }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_ironbeak_hammershark',
    apexFamilySlug: 'ironbeak_hammershark',
    habitatZone: 'abyssal_storm_sea',
    threatTier: 'A',
    name: '铁吻锤头鲛',
    nameEn: 'Ironbeak Hammerhead Shark',
    lore: '巡游风暴海沟礁盘，压低宽扁铁质吻锤摆尾蓄力即破浪猛撞前兆，趁其撞礁晕眩重锤敲击可击裂铁骨吻。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.066,
    gridDims: [57, 38, 79],
    bounds: Object.freeze({ min: Object.freeze({ x: -1.485, y: 0, z: -2.31 }), max: Object.freeze({ x: 1.485, y: 2.112, z: 2.31 }) }),
    declaredPrimitives: 142,
    declaredVertices: 7200,
    weaknessDamageType: 'thunder_bludgeoning',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'apex', 'abyssal_storm_sea', 'ironbeak_hammershark', 'hammer_shark'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 11, z: 9,  rx: 1.0, ry: 1.2, rz: 1.4 },
          { x: mx, y: 11, z: 22, rx: 1.9, ry: 2.0, rz: 2.4 },
          { x: mx, y: 11, z: 36, rx: 2.9, ry: 3.1, rz: 3.2 },
          { x: mx, y: 11, z: 50, rx: 3.4, ry: 3.5, rz: 3.4 },
          { x: mx, y: 11, z: 62, rx: 2.8, ry: 2.6, rz: 2.8 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 12,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x1e293b,
            flankHex: 0x475569,
            bellyHex: 0xe2e8f0,
          }),
        }
      );

      // Coplanar horizontal pectoral fins, tall sickle dorsal fin, & tall vertical crescent caudal fin!
      g.symMembrane(
        { x: mx - 2, y: 8, z: 53 },
        { x: 6, y: 8, z: 38 },
        { x: mx - 2, y: 8, z: 42 },
        { ch: CH_HARD, thickness: 1, color: 0x334155, edgeColor: 0x334155 }
      );
      g.membrane(
        { x: mx, y: 13, z: 49 },
        { x: mx, y: 32, z: 39 },
        { x: mx, y: 13, z: 37 },
        { ch: CH_HARD, thickness: 1, color: 0x334155, edgeColor: 0x94a3b8 }
      );
      g.membrane(
        { x: mx, y: 11, z: 12 },
        { x: mx, y: 30, z: 2 },
        { x: mx, y: 11, z: 9 },
        { ch: CH_HARD, thickness: 1, color: 0x334155, edgeColor: 0x94a3b8 }
      );
      g.membrane(
        { x: mx, y: 11, z: 12 },
        { x: mx, y: 1, z: 4 },
        { x: mx, y: 11, z: 9 },
        { ch: CH_HARD, thickness: 1, color: 0x334155, edgeColor: 0x94a3b8 }
      );

      g.spine(
        [
          { x: mx, y: 7, z: 58, rx: 1.9, ry: 0.95, rz: 1.6 },
          { x: mx, y: 6, z: 64, rx: 1.3, ry: 0.85, rz: 1.2 },
        ],
        { ch: CH_HARD, stepsPerSeg: 5, color: 0xcbd5e1 }
      );
      for (const zt of [61, 63, 65]) {
        g.symSet(mx - 1, 8, zt, 0xf8fafc, CH_HARD);
      }

      g.symSpine(
        [
          { x: mx, y: 12, z: 65, rx: 2.2, ry: 1.5, rz: 2.4 },
          { x: mx - 11, y: 12, z: 69, rx: 1.8, ry: 1.3, rz: 2.2 },
          { x: mx - 21, y: 12, z: 67, rx: 1.5, ry: 1.2, rz: 2.0 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 12,
          colorFn: (_x, _y, z) => (z >= 70 ? 0xd4d4d8 : 0x27272a),
        }
      );
      g.symSet(mx - 22, 12, 68, 0x38bdf8, CH_GLOW);
      g.symSet(mx - 22, 12, 67, 0xe0f2fe, CH_GLOW);
    },
  }),

  Object.freeze({
    id: 'c7_apex_coralback_seaturtle',
    apexFamilySlug: 'coralback_seaturtle',
    habitatZone: 'abyssal_storm_sea',
    threatTier: 'S',
    name: '珊甲巨海龟',
    nameEn: 'Coralback Reef Seaturtle',
    lore: '栖息深海珊瑚海沟，缩首入壳并震动背礁即高压水柱喷发前兆，钝锤敲击甲脊钙化接缝可震落海龟珊瑚背。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.068,
    gridDims: [69, 40, 67],
    bounds: Object.freeze({ min: Object.freeze({ x: -2.074, y: 0, z: -1.496 }), max: Object.freeze({ x: 2.074, y: 1.564, z: 1.496 }) }),
    declaredPrimitives: 148,
    declaredVertices: 7850,
    weaknessDamageType: 'bludgeoning_thunder',
    primaryStratumIndex: 0,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'abyssal_storm_sea', 'coralback_seaturtle', 'coral_turtle'],
    sculpt(g) {
      const mx = g.midX;
      // Domed teal-basalt carapace over sand-gold plastron
      g.ellipsoid(mx, 8, 32, 8.6, 4.6, 11.2, (_x, y) => {
        if (y <= 4) return 0xfef3c7;
        if (y >= 10) return 0x134e4a;
        return 0x115e59;
      }, CH_HARD);

      // Four wide coplanar 1-voxel-thin sea-paddle flippers deeply rooted inside the shell margin (y=6)!
      g.symMembrane(
        { x: mx - 5, y: 6, z: 39 },
        { x: 4, y: 6, z: 30 },
        { x: mx - 6, y: 6, z: 32 },
        { ch: CH_BASE, thickness: 1, color: 0x0f766e, edgeColor: 0x0f766e }
      );
      g.symSpine(
        [
          { x: mx - 5, y: 6, z: 39, rx: 0.95, ry: 0.9, rz: 0.95 },
          { x: 6, y: 6, z: 31, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_BASE, stepsPerSeg: 12, color: 0x115e59 }
      );
      g.symMembrane(
        { x: mx - 4, y: 6, z: 24 },
        { x: mx - 15, y: 6, z: 13 },
        { x: mx - 3, y: 6, z: 21 },
        { ch: CH_BASE, thickness: 1, color: 0x0f766e, edgeColor: 0x0f766e }
      );

      // S-extended sea-turtle neck, hooked tomium beak & dual-tone golden eyes
      g.spine(
        [
          { x: mx, y: 7, z: 42, rx: 1.7, ry: 1.5, rz: 1.7 },
          { x: mx, y: 9, z: 49, rx: 1.4, ry: 1.4, rz: 1.5 },
          { x: mx, y: 11, z: 55, rx: 1.7, ry: 1.6, rz: 1.8 },
        ],
        { ch: CH_BASE, stepsPerSeg: 7, color: 0x0f766e }
      );
      g.spine(
        [
          { x: mx, y: 8.8, z: 52, rx: 1.15, ry: 0.88, rz: 1.15 },
          { x: mx, y: 8.2, z: 57, rx: 0.9,  ry: 0.85, rz: 0.9 },
        ],
        { ch: CH_HARD, stepsPerSeg: 5, color: 0xfef3c7 }
      );
      g.symSet(mx - 2, 12, 54, 0x0f172a, CH_HARD);
      g.symSet(mx - 2, 12, 55, 0xfacc15, CH_GLOW);
      g.symSet(mx - 2, 12, 56, 0xfef9c3, CH_GLOW);

      // Multi-branching living reef coral antlers atop carapace
      g.spine(
        [
          { x: mx, y: 10, z: 32, rx: 1.2, ry: 1.2, rz: 1.2 },
          { x: mx, y: 23, z: 29, rx: 0.88, ry: 0.88, rz: 0.88 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 8, color: 0x22d3ee }
      );
      g.line6(mx, 18, 30, mx - 5, 26, 27, 0xa5f3fc, CH_GLOW, true);

      g.symSpine(
        [
          { x: mx - 4, y: 10, z: 36, rx: 1.0, ry: 1.0, rz: 1.0 },
          { x: mx - 8, y: 20, z: 39, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 6, color: 0xf43f5e }
      );
      g.symSpine(
        [
          { x: mx - 4, y: 10, z: 27, rx: 1.0, ry: 1.0, rz: 1.0 },
          { x: mx - 8, y: 19, z: 23, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 6, color: 0xfb923c }
      );
    },
  }),

  // =========================================================================
  // 4. 火山熔岩家族 (volcanic_magma_rift — 4 Apex Monsters)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_magmacrown_tyrant',
    apexFamilySlug: 'magmacrown_tyrant',
    habitatZone: 'volcanic_magma_rift',
    threatTier: 'SS',
    name: '熔冠暴君蜥',
    nameEn: 'Magmacrown Tyrant Saurian',
    lore: '称霸火山口熔岩湖畔，低头磨地令头冠亮起赤红即咬碎大地前兆，水冰武器冷却硬化头冠后最易击碎熔岩冠。',
    category: 'creature',
    rigCategory: 'biped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.070,
    gridDims: [45, 52, 81],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.525, y: 0, z: -2.485 }), max: Object.freeze({ x: 0.525, y: 2.94, z: 2.485 }) }),
    declaredPrimitives: 148,
    declaredVertices: 7850,
    weaknessDamageType: 'water_ice_bludgeoning',
    primaryStratumIndex: 6,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'volcanic_magma_rift', 'magmacrown_tyrant', 'theropod'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 18, z: 3,  rx: 0.9, ry: 0.9, rz: 1.2 },
          { x: mx, y: 17, z: 16, rx: 1.5, ry: 1.5, rz: 1.8 },
          { x: mx, y: 18, z: 29, rx: 2.3, ry: 2.4, rz: 2.4 },
          { x: mx, y: 20, z: 40, rx: 3.1, ry: 3.3, rz: 3.1 },
          { x: mx, y: 22, z: 50, rx: 3.4, ry: 3.7, rz: 3.3 },
          { x: mx, y: 26, z: 58, rx: 2.5, ry: 2.7, rz: 2.5 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 12,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x27272a,
            flankHex: 0x991b1b,
            bellyHex: 0xd97706,
          }),
        }
      );

      sculptTheropodHindlegs(g, {
        hipOffsetX: 3,
        limbOffsetX: 5,
        hipY: 19,
        hipZ: 39,
        thighR: 1.8,
        kneeR: 1.4,
        upperLegHex: 0x7f1d1d,
        lowerLegHex: 0x450a0a,
        toeScaleHex: 0x27272a,
        clawHex: 0x18181b,
      });
      g.line6(mx - 3, 19, 52, mx - 4, 15, 56, 0x18181b, CH_HARD, true);

      sculptApexOpenJaws(g, {
        yBase: 29,
        zBase: 59,
        lenZ: 13,
        headR: 2.5,
        dorsalHex: 0x18181b,
        snoutHex: 0x7f1d1d,
        jawHex: 0x450a0a,
        fangHex: 0xfafaf9,
        eyeIrisHex: 0xfacc15,
        eyePupilHex: 0xfef9c3,
      });

      g.spine(
        [
          { x: mx, y: 31, z: 62, rx: 1.3, ry: 1.3, rz: 1.4 },
          { x: mx, y: 41, z: 56, rx: 0.9, ry: 0.9, rz: 1.0 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 8, colorFn: (_x, _y, _z, t) => (t > 0.5 ? 0xfef08a : 0xf97316) }
      );
      g.symSpine(
        [
          { x: mx - 2, y: 30, z: 61, rx: 1.1, ry: 1.1, rz: 1.1 },
          { x: mx - 5, y: 38, z: 55, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 7, colorFn: (_x, _y, _z, t) => (t > 0.55 ? 0xfacc15 : 0xea580c) }
      );
      for (let i = 0; i < 6; i += 1) {
        const zs = 18 + i * 7;
        g.line6(mx, 21 + Math.floor(i * 0.7), zs, mx, 25 + Math.floor(i * 0.7), zs - 2, 0xf97316, CH_GLOW, false);
      }
    },
  }),

  Object.freeze({
    id: 'c7_apex_ashplume_firebird',
    apexFamilySlug: 'ashplume_firebird',
    habitatZone: 'volcanic_magma_rift',
    threatTier: 'S',
    name: '灰烬火翼鸟',
    nameEn: 'Ashplume Cinder Firebird',
    lore: '筑巢于喷烟火山灰柱顶端，抖落火星绒羽即旋转火风俯冲前兆，趁其落地散热时斩击尾翼可削下余烬羽。',
    category: 'creature',
    rigCategory: 'avian',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.068,
    gridDims: [89, 46, 71],
    bounds: Object.freeze({ min: Object.freeze({ x: -2.958, y: 0, z: -2.176 }), max: Object.freeze({ x: 2.958, y: 1.972, z: 2.176 }) }),
    declaredPrimitives: 148,
    declaredVertices: 7600,
    weaknessDamageType: 'water_piercing',
    primaryStratumIndex: 6,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'volcanic_magma_rift', 'ashplume_firebird', 'fire_avian'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 15, z: 22, rx: 1.3, ry: 1.2, rz: 1.7 },
          { x: mx, y: 17, z: 33, rx: 1.9, ry: 1.9, rz: 2.1 },
          { x: mx, y: 20, z: 43, rx: 2.3, ry: 2.4, rz: 2.3 },
          { x: mx, y: 26, z: 50, rx: 1.5, ry: 1.6, rz: 1.6 },
          { x: mx, y: 31, z: 55, rx: 1.3, ry: 1.4, rz: 1.4 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 9,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x3f3f46,
            flankHex: 0x9a3412,
            bellyHex: 0xfdba74,
          }),
        }
      );

      sculptTheropodHindlegs(g, {
        hipOffsetX: 2,
        limbOffsetX: 4,
        hipY: 15,
        hipZ: 36,
        thighR: 1.1,
        kneeR: 0.9,
        upperLegHex: 0x7c2d12,
        lowerLegHex: 0x3f3f46,
        toeScaleHex: 0xd97706,
        clawHex: 0x18181b,
      });

      g.spine(
        [
          { x: mx, y: 32, z: 55, rx: 1.5, ry: 1.4, rz: 1.5 },
          { x: mx, y: 32, z: 60, rx: 1.0, ry: 1.0, rz: 1.2 },
        ],
        { ch: CH_BASE, stepsPerSeg: 6, color: 0x431407 }
      );
      g.line6(mx, 32, 60, mx, 30, 65, 0xfacc15, CH_HARD, false);
      g.line6(mx, 30, 58, mx, 29, 63, 0xd97706, CH_HARD, false);
      g.symSet(mx - 2, 33, 57, 0xfef08a, CH_GLOW);
      g.line6(mx, 33, 56, mx, 42, 46, (t) => (t > 0.5 ? 0xfef08a : 0xf97316), CH_GLOW, false);
      g.line6(mx - 1, 33, 55, mx - 4, 40, 47, 0xea580c, CH_GLOW, true);

      const yW = 20;
      const shoulder = { x: mx - 1, y: yW, z: 44 };
      const wrist = { x: mx - 18, y: yW, z: 47 };
      const tip1 = { x: 1, y: yW, z: 34 };
      const tip2 = { x: 12, y: yW, z: 27 };
      const flank = { x: mx - 1, y: yW, z: 34 };

      g.symMembrane(shoulder, wrist, flank, { ch: CH_GLOW, thickness: 1, color: 0xea580c, edgeColor: 0xea580c });
      g.symMembrane(wrist, tip2, flank, { ch: CH_GLOW, thickness: 1, color: 0xea580c, edgeColor: 0xea580c });
      g.symMembrane(wrist, tip1, tip2, { ch: CH_GLOW, thickness: 1, color: 0xf97316, edgeColor: 0xf97316 });

      g.symSpine(
        [
          { x: shoulder.x, y: yW, z: shoulder.z, rx: 0.88, ry: 0.88, rz: 0.88 },
          { x: wrist.x, y: yW, z: wrist.z, rx: 0.85, ry: 0.88, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 13, color: 0x3f3f46 }
      );
      g.line6(wrist.x, yW, wrist.z, tip1.x, yW, tip1.z, 0xfacc15, CH_GLOW, true);
      g.line6(wrist.x, yW, wrist.z, tip2.x, yW, tip2.z, 0xfacc15, CH_GLOW, true);

      g.symMembrane(
        { x: mx, y: 15, z: 23 },
        { x: mx - 8, y: 15, z: 3 },
        { x: mx, y: 15, z: 14 },
        { ch: CH_GLOW, thickness: 1, color: 0xf97316, edgeColor: 0xfacc15 }
      );
      g.line6(mx, 15, 22, mx, 17, 2, 0xfef08a, CH_GLOW, false);
    },
  }),

  Object.freeze({
    id: 'c7_apex_blacksteel_taildrake',
    apexFamilySlug: 'blacksteel_taildrake',
    habitatZone: 'volcanic_magma_rift',
    threatTier: 'S',
    name: '黑钢锤尾龙',
    nameEn: 'Blacksteel Clubtail Drake',
    lore: '游荡于富铁火山矿脉，高翘包裹铁渣的重尾蓄力即回旋重砸前兆，待尾锤砸入地面拔出前猛砍尾根可断黑钢尾。',
    category: 'creature',
    rigCategory: 'biped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.068,
    gridDims: [43, 46, 79],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.646, y: 0, z: -2.278 }), max: Object.freeze({ x: 0.646, y: 1.836, z: 2.278 }) }),
    declaredPrimitives: 146,
    declaredVertices: 7700,
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 6,
    dietCategory: 'lithovore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'volcanic_magma_rift', 'blacksteel_taildrake', 'brute_drake'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 21, z: 11, rx: 1.6, ry: 1.6, rz: 1.8 },
          { x: mx, y: 17, z: 24, rx: 1.9, ry: 1.8, rz: 2.0 },
          { x: mx, y: 18, z: 37, rx: 2.7, ry: 2.9, rz: 2.8 },
          { x: mx, y: 20, z: 48, rx: 3.0, ry: 3.2, rz: 3.0 },
          { x: mx, y: 23, z: 57, rx: 2.2, ry: 2.4, rz: 2.2 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 11,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x18181b,
            flankHex: 0x3f3f46,
            bellyHex: 0x78716c,
          }),
        }
      );

      sculptTheropodHindlegs(g, {
        hipOffsetX: 3,
        limbOffsetX: 5,
        hipY: 17,
        hipZ: 39,
        thighR: 1.5,
        kneeR: 1.2,
        upperLegHex: 0x3f3f46,
        lowerLegHex: 0x27272a,
        toeScaleHex: 0x52525b,
        clawHex: 0x09090b,
      });
      g.line6(mx - 3, 18, 51, mx - 5, 14, 55, 0x18181b, CH_HARD, true);

      sculptApexOpenJaws(g, {
        yBase: 25,
        zBase: 58,
        lenZ: 11,
        headR: 2.1,
        dorsalHex: 0x18181b,
        snoutHex: 0x27272a,
        jawHex: 0x52525b,
        fangHex: 0xe4e4e7,
        eyeIrisHex: 0xf97316,
        eyePupilHex: 0xfef08a,
      });
      g.symSpine(
        [
          { x: mx - 2, y: 27, z: 59, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx - 5, y: 33, z: 53, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 6, color: 0x71717a }
      );

      g.ellipsoid(mx, 22, 8, 4.4, 3.4, 5.4, (_x, y, z) => {
        if (Math.abs(y - 22) <= 1 && z <= 11) return 0xd4d4d8;
        return 0x18181b;
      }, CH_HARD);
      g.symMembrane(
        { x: mx - 3, y: 22, z: 12 },
        { x: mx - 9, y: 22, z: 7 },
        { x: mx - 3, y: 22, z: 4 },
        { ch: CH_HARD, thickness: 1, color: 0xe4e4e7, edgeColor: 0xe4e4e7 }
      );
      g.line6(mx, 25, 4, mx, 25, 12, 0xf97316, CH_GLOW, false);
      for (const zs of [25, 33, 41, 49]) {
        g.line6(mx, 21, zs, mx, 25, zs - 2, 0x71717a, CH_HARD, false);
      }
    },
  }),

  Object.freeze({
    id: 'c7_apex_brimstone_twinsalamander',
    apexFamilySlug: 'brimstone_twinsalamander',
    habitatZone: 'volcanic_magma_rift',
    threatTier: 'A',
    name: '硫火双头鲵',
    nameEn: 'Brimstone Twinhead Salamander',
    lore: '盘踞沸腾硫磺毒泉，左右双头交替鼓起黄紫喉囊即毒火交喷前兆，冰刃刺破充气喉下软膜可摘取双鲵硫毒囊。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.060,
    gridDims: [55, 34, 73],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.69, y: 0, z: -1.95 }), max: Object.freeze({ x: 0.69, y: 1.08, z: 1.95 }) }),
    declaredPrimitives: 144,
    declaredVertices: 7900,
    weaknessDamageType: 'ice_piercing',
    primaryStratumIndex: 6,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'apex', 'volcanic_magma_rift', 'brimstone_twinsalamander', 'twin_amphibian'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx + 4, y: 5, z: 3,  rx: 0.9, ry: 1.1, rz: 1.2 },
          { x: mx - 3, y: 6, z: 15, rx: 1.3, ry: 1.6, rz: 1.7 },
          { x: mx,     y: 8, z: 27, rx: 2.6, ry: 2.2, rz: 2.5 },
          { x: mx,     y: 9, z: 40, rx: 3.4, ry: 2.5, rz: 3.0 },
          { x: mx,     y: 9, z: 49, rx: 3.2, ry: 2.3, rz: 2.6 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 11,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x3b0764,
            flankHex: 0x581c87,
            bellyHex: 0xfde68a,
          }),
        }
      );
      g.membrane(
        { x: mx, y: 10, z: 28 },
        { x: mx - 3, y: 15, z: 14 },
        { x: mx + 4, y: 6, z: 3 },
        { ch: CH_GLOW, thickness: 1, color: 0xa855f7, edgeColor: 0xfacc15 }
      );

      sculptBentQuadrupedLegs(g, {
        rootOffsetX: 3,
        offsetX: 6,
        hipY: 8,
        shoulderY: 9,
        hindZ: 27,
        foreZ: 43,
        upperR: 1.2,
        midR: 1.0,
        lowerR: 0.9,
        pawR: 1.0,
        thighHex: 0x4c1d95,
        shankHex: 0x78350f,
        clawHex: 0xd97706,
      });

      g.spine(
        [
          { x: mx - 2, y: 10, z: 49, rx: 1.8, ry: 1.6, rz: 1.8 },
          { x: mx - 8, y: 14, z: 56, rx: 1.6, ry: 1.4, rz: 1.6 },
          { x: mx - 10, y: 16, z: 64, rx: 1.3, ry: 1.2, rz: 1.4 },
        ],
        { ch: CH_BASE, stepsPerSeg: 8, color: 0x92400e }
      );
      g.ellipsoid(mx - 9, 11, 59, 2.2, 2.0, 2.4, 0xfacc15, CH_GLOW);
      g.line6(mx - 10, 14, 60, mx - 10, 13, 66, 0xfde68a, CH_HARD, false);
      g.set(mx - 11, 17, 61, 0xf97316, CH_GLOW);

      g.spine(
        [
          { x: mx + 2, y: 10, z: 49, rx: 1.8, ry: 1.6, rz: 1.8 },
          { x: mx + 8, y: 14, z: 56, rx: 1.6, ry: 1.4, rz: 1.6 },
          { x: mx + 10, y: 16, z: 64, rx: 1.3, ry: 1.2, rz: 1.4 },
        ],
        { ch: CH_BASE, stepsPerSeg: 8, color: 0x581c87 }
      );
      g.ellipsoid(mx + 9, 11, 59, 2.2, 2.0, 2.4, 0xc084fc, CH_GLOW);
      g.line6(mx + 10, 14, 60, mx + 10, 13, 66, 0xe9d5ff, CH_HARD, false);
      g.set(mx + 11, 17, 61, 0xfef08a, CH_GLOW);
    },
  }),

  // =========================================================================
  // 5. 幽暗地底家族 (subterranean_gloom_cavern — 3 Apex Monsters)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_crystalcluster_blinddrake',
    eyelessWaiver: true,
    apexFamilySlug: 'crystalcluster_blinddrake',
    habitatZone: 'subterranean_gloom_cavern',
    threatTier: 'S',
    name: '晶簇盲眼龙',
    nameEn: 'Crystalcluster Blind Cavern Drake',
    lore: '潜行无光深渊晶窟，双目退化靠背脊紫晶簇听声辨位，投掷音爆震乱晶簇波长后重击背峰可敲落盲龙共鸣晶。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.064,
    gridDims: [45, 44, 69],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.48, y: 0, z: -1.984 }), max: Object.freeze({ x: 0.48, y: 1.856, z: 1.984 }) }),
    declaredPrimitives: 146,
    declaredVertices: 7600,
    weaknessDamageType: 'bludgeoning_sonic',
    primaryStratumIndex: 4,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'apex', 'subterranean_gloom_cavern', 'crystalcluster_blinddrake', 'blind_drake'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 10, z: 4,  rx: 0.9, ry: 0.9, rz: 1.1 },
          { x: mx, y: 10, z: 15, rx: 1.3, ry: 1.2, rz: 1.6 },
          { x: mx, y: 13, z: 26, rx: 2.1, ry: 2.0, rz: 2.1 },
          { x: mx, y: 15, z: 36, rx: 2.5, ry: 2.4, rz: 2.5 },
          { x: mx, y: 17, z: 46, rx: 2.1, ry: 2.1, rz: 2.1 },
          { x: mx, y: 19, z: 53, rx: 1.6, ry: 1.6, rz: 1.7 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 10,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x94a3b8,
            flankHex: 0xe2e8f0,
            bellyHex: 0xf8fafc,
          }),
        }
      );

      sculptBentQuadrupedLegs(g, {
        rootOffsetX: 2,
        offsetX: 6,
        hipY: 13,
        shoulderY: 15,
        hindZ: 26,
        foreZ: 44,
        upperR: 1.25,
        midR: 1.05,
        lowerR: 0.9,
        pawR: 1.0,
        thighHex: 0xcbd5e1,
        shankHex: 0x94a3b8,
        clawHex: 0x334155,
      });

      sculptApexOpenJaws(g, {
        yBase: 19,
        zBase: 53,
        lenZ: 10,
        headR: 1.65,
        dorsalHex: 0xcbd5e1,
        snoutHex: 0xe2e8f0,
        jawHex: 0x94a3b8,
        fangHex: 0xf8fafc,
        hasEyes: false,
      });
      g.line6(mx - 2, 18, 57, mx - 6, 14, 53, 0xa855f7, CH_GLOW, true);

      const crystalNodes = [
        [mx, 15, 30, mx, 30, 25, 0xa855f7, 0xf0abfc],
        [mx, 16, 40, mx, 33, 35, 0x7e22ce, 0xe879f9],
        [mx, 10, 5,  mx, 16, 2,  0xa855f7, 0x38bdf8],
      ];
      for (const [x0, y0, z0, x1, y1, z1, cA, cB] of crystalNodes) {
        g.spine(
          [
            { x: x0, y: y0, z: z0, rx: 1.25, ry: 1.25, rz: 1.25 },
            { x: x1, y: y1, z: z1, rx: 0.85, ry: 0.85, rz: 0.85 },
          ],
          { ch: CH_GLOW, stepsPerSeg: 7, colorFn: (_x, _y, _z, t) => (t > 0.55 ? cB : cA) }
        );
      }
      g.symSpine(
        [
          { x: mx - 1, y: 15, z: 36, rx: 1.0, ry: 1.0, rz: 1.0 },
          { x: mx - 6, y: 26, z: 32, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 7, color: 0x38bdf8 }
      );
      g.symSpine(
        [
          { x: mx - 1, y: 16, z: 44, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx - 5, y: 25, z: 41, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_GLOW, stepsPerSeg: 6, color: 0x22d3ee }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_gloomfungus_scythebug',
    apexFamilySlug: 'gloomfungus_scythebug',
    habitatZone: 'subterranean_gloom_cavern',
    threatTier: 'A',
    name: '幽蕈巨镰虫',
    nameEn: 'Gloomfungus Giant Scythebug',
    lore: '寄生地下发光巨蕈林，摩擦锯齿胸甲散播麻痹孢粉即突刺前兆，火把焚尽菌丝后劈砍前胸背板可破镰虫锯齿甲。',
    category: 'creature',
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.062,
    gridDims: [49, 42, 61],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.961, y: 0, z: -1.612 }), max: Object.freeze({ x: 0.961, y: 1.798, z: 1.612 }) }),
    declaredPrimitives: 146,
    declaredVertices: 7600,
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 4,
    dietCategory: 'symbiotic_colonial',
    trophicTier: 4,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'apex', 'subterranean_gloom_cavern', 'gloomfungus_scythebug', 'fungal_insect'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 11, z: 8,  rx: 1.8, ry: 1.7, rz: 2.0 },
          { x: mx, y: 12, z: 19, rx: 3.1, ry: 2.7, rz: 3.0 },
          { x: mx, y: 12, z: 30, rx: 2.6, ry: 2.4, rz: 2.6 },
          { x: mx, y: 15, z: 39, rx: 2.0, ry: 2.0, rz: 2.1 },
          { x: mx, y: 19, z: 46, rx: 1.6, ry: 1.5, rz: 1.7 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 9,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x312e81,
            flankHex: 0x4338ca,
            bellyHex: 0x1e1b4b,
          }),
        }
      );

      for (const [lz, rootY] of [[18, 12], [27, 12], [36, 14]]) {
        g.symSpine(
          [
            { x: mx - 1, y: rootY, z: lz, rx: 1.0, ry: 1.0, rz: 1.0 },
            { x: mx - 9, y: 15, z: lz - 1, rx: 0.88, ry: 0.88, rz: 0.88 },
          ],
          { ch: CH_BASE, stepsPerSeg: 6, color: 0x312e81 }
        );
        g.line6(mx - 9, 15, lz - 1, mx - 15, 0, lz + 1, 0x1e1b4b, CH_HARD, true);
      }

      g.symSet(mx - 2, 20, 47, 0xfacc15, CH_GLOW);
      g.symSet(mx - 2, 20, 48, 0xfef9c3, CH_GLOW);
      g.line6(mx - 1, 18, 47, mx - 2, 16, 51, 0x818cf8, CH_HARD, true);
      g.line6(mx - 1, 20, 47, mx - 5, 28, 53, 0x818cf8, CH_HARD, true);

      const sx = mx - 5;
      const sShoulder = { x: mx - 1, y: 16, z: 42 };
      const sElbow = { x: sx, y: 24, z: 50 };
      const sTip = { x: sx, y: 10, z: 57 };
      g.symSpine(
        [
          { ...sShoulder, rx: 1.0, ry: 1.0, rz: 1.0 },
          { ...sElbow, rx: 0.9, ry: 0.9, rz: 0.9 },
        ],
        { ch: CH_HARD, stepsPerSeg: 7, color: 0x4f46e5 }
      );
      g.symMembrane(sElbow, sTip, { x: sx, y: 18, z: 47 }, {
        ch: CH_HARD,
        thickness: 1,
        color: 0x6366f1,
        edgeColor: 0x22d3ee,
      });

      g.spine(
        [
          { x: mx, y: 12, z: 21, rx: 1.1, ry: 1.1, rz: 1.1 },
          { x: mx, y: 23, z: 19, rx: 0.95, ry: 0.95, rz: 0.95 },
        ],
        { ch: CH_BASE, stepsPerSeg: 6, color: 0xe2e8f0 }
      );
      g.ellipsoid(mx, 24, 19, 4.2, 1.9, 4.2, (_x, y) => (y >= 24 ? 0x22d3ee : 0xc084fc), CH_GLOW);

      g.symSpine(
        [
          { x: mx - 1, y: 12, z: 14, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx - 5, y: 19, z: 12, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_BASE, stepsPerSeg: 5, color: 0xe2e8f0 }
      );
      g.symEllipsoid(mx - 5, 20, 12, 2.5, 1.5, 2.5, 0xc084fc, CH_GLOW);
    },
  }),

  Object.freeze({
    id: 'c7_apex_darkmagnet_armorrhino',
    apexFamilySlug: 'darkmagnet_armorrhino',
    habitatZone: 'subterranean_gloom_cavern',
    threatTier: 'S',
    name: '暗磁重甲犀',
    nameEn: 'Darkmagnet Armored Rhino',
    lore: '横行地底磁铁矿洞，鼻端巨角嗡鸣吸附碎铁即磁暴猛冲前兆，雷击逆转磁场弹开铁屑后重锤猛砸可断重铁角。',
    category: 'creature',
    rigCategory: 'quadruped',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.068,
    gridDims: [45, 42, 71],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.51, y: 0, z: -2.142 }), max: Object.freeze({ x: 0.51, y: 2.108, z: 2.142 }) }),
    declaredPrimitives: 148,
    declaredVertices: 7900,
    weaknessDamageType: 'thunder_bludgeoning',
    primaryStratumIndex: 3,
    dietCategory: 'lithovore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'apex', 'subterranean_gloom_cavern', 'darkmagnet_armorrhino', 'magnet_rhino'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 12, z: 6,  rx: 0.9,  ry: 0.9,  rz: 1.1 },
          { x: mx, y: 15, z: 17, rx: 2.4,  ry: 2.3,  rz: 2.4 },
          { x: mx, y: 16, z: 28, rx: 3.0,  ry: 3.0,  rz: 2.9 },
          { x: mx, y: 19, z: 39, rx: 3.2,  ry: 3.4,  rz: 3.0 },
          { x: mx, y: 15, z: 48, rx: 2.3,  ry: 2.4,  rz: 2.3 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 9,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x18181b,
            flankHex: 0x3f3f46,
            bellyHex: 0x52525b,
          }),
        }
      );

      sculptBentQuadrupedLegs(g, {
        rootOffsetX: 2,
        offsetX: 6,
        hipY: 14,
        shoulderY: 16,
        hindZ: 17,
        foreZ: 38,
        upperR: 1.25,
        midR: 1.05,
        lowerR: 0.95,
        pawR: 1.05,
        thighHex: 0x3f3f46,
        shankHex: 0x27272a,
        clawHex: 0x71717a,
      });

      sculptApexOpenJaws(g, {
        yBase: 14,
        zBase: 48,
        lenZ: 11,
        headR: 2.0,
        dorsalHex: 0x18181b,
        snoutHex: 0x27272a,
        jawHex: 0x52525b,
        fangHex: 0xd4d4d8,
        eyeIrisHex: 0x38bdf8,
        eyePupilHex: 0xe0f2fe,
      });

      g.spine(
        [
          { x: mx, y: 14, z: 57, rx: 1.65, ry: 1.65, rz: 1.65 },
          { x: mx, y: 20, z: 62, rx: 1.25, ry: 1.25, rz: 1.3 },
          { x: mx, y: 29, z: 66, rx: 0.88, ry: 0.88, rz: 0.92 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 9,
          colorFn: (_x, y) => (y > 24 ? 0xd4d4d8 : 0x09090b),
        }
      );
      g.line6(mx, 17, 60, mx, 30, 67, 0x38bdf8, CH_GLOW, false);
      g.spine(
        [
          { x: mx, y: 16, z: 52, rx: 1.15, ry: 1.15, rz: 1.15 },
          { x: mx, y: 22, z: 54, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 5, color: 0x71717a }
      );

      for (const zs of [24, 32, 40]) {
        g.line6(mx - 3, 17, zs, mx - 5, 20, zs - 1, 0x818cf8, CH_GLOW, true);
      }
    },
  }),
]);

/* ============================================================================
 * Session 2 Voxel V3.2 Mastercraft - Articulated Apex Monsters (Part 1/2)
 * ========================================================================== */

export const APEX_W02_PART1_DESCRIPTORS = Object.freeze({
  c7_apex_avalanche_sabertooth: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'quadruped',
        idle: 'prowl',
        strideHz: 1.54,
        breathHz: 0.36,
        breath: 0.011,
        sway: 0.058,
        counter: 0.072,
        tailLag: 0.64,
        curiosity: 0.14,
        windup: 0.34,
        strike: 0.18,
        recovery: 0.54,
      },
      'quadruped'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_pounce',
      'attack_charge',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_sandstorm_hornwhale: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'aquatic',
        idle: 'prowl',
        strideHz: 0.86,
        breathHz: 0.24,
        breath: 0.018,
        sway: 0.16,
        lateral: 0.032,
        tailLag: 0.82,
        curiosity: 0.09,
        windup: 0.44,
        strike: 0.24,
        recovery: 0.72,
      },
      'serpentine_aquatic'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'swim',
      'dive',
      'surface',
      'bank',
      'backstep',
      'attack_bite',
      'attack_charge',
      'attack_tail_sweep',
      'attack_breach_slam',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_redsand_frilldrake: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'quadruped',
        idle: 'guard',
        strideHz: 1.52,
        breathHz: 0.34,
        breath: 0.012,
        sway: 0.068,
        counter: 0.065,
        tailLag: 0.72,
        crestLag: 0.24,
        curiosity: 0.16,
        windup: 0.36,
        strike: 0.19,
        recovery: 0.56,
      },
      'quadruped'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_breath',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_goldplate_scorpking: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'crustacean_arachnid',
        idle: 'guard',
        strideHz: 1.48,
        breathHz: 0.32,
        breath: 0.012,
        sway: 0.055,
        lateral: 0.024,
        counter: 0.04,
        tailLag: 0.58,
        curiosity: 0.11,
        windup: 0.38,
        strike: 0.2,
        recovery: 0.62,
      },
      'arachnid'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_stomp',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_frostwing_icedrake: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'avian_winged',
        idle: 'prowl',
        strideHz: 1.14,
        breathHz: 0.28,
        breath: 0.014,
        wingLag: 0.68,
        wingAsymmetry: 0.07,
        glideRatio: 0.48,
        tailLag: 0.72,
        curiosity: 0.1,
        windup: 0.38,
        strike: 0.22,
        recovery: 0.66,
      },
      'winged_drake'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_breath',
      'attack_stomp',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_icecrown_mammoth: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'colossal_boss',
        idle: 'graze',
        strideHz: 0.78,
        breathHz: 0.25,
        breath: 0.024,
        lateral: 0.048,
        sway: 0.04,
        counter: 0.05,
        tailLag: 0.62,
        curiosity: 0.09,
        windup: 0.42,
        strike: 0.25,
        recovery: 0.74,
      },
      'quadruped'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'graze',
      'attack_charge',
      'attack_stomp',
      'attack_tail_sweep',
      'attack_bite',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_riptide_seawyrm: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'serpentine',
        idle: 'coil',
        strideHz: 1.04,
        breathHz: 0.3,
        breath: 0.012,
        sway: 0.14,
        lateral: 0.02,
        tailLag: 0.76,
        curiosity: 0.12,
        windup: 0.38,
        strike: 0.22,
        recovery: 0.64,
      },
      'serpentine_aquatic'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'swim',
      'dive',
      'surface',
      'bank',
      'attack_bite',
      'attack_tail_sweep',
      'attack_charge',
      'attack_breath',
      'attack_breach_slam',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_ironbeak_hammershark: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'aquatic',
        idle: 'prowl',
        strideHz: 0.96,
        breathHz: 0.32,
        breath: 0.01,
        sway: 0.12,
        lateral: 0.018,
        tailLag: 0.74,
        curiosity: 0.08,
        windup: 0.36,
        strike: 0.21,
        recovery: 0.62,
      },
      'serpentine_aquatic'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'swim',
      'dive',
      'surface',
      'bank',
      'attack_bite',
      'attack_tail_sweep',
      'attack_charge',
      'attack_breach_slam',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
});

function sweepWorld(w, pts, r0, r1, color, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.9, r0 + (r1 - r0) * gt);
      w.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        color,
        mat
      );
    }
  }
}

function sheetWorld(w, pA, pB, pC, color, r = 0.85, mat = 1) {
  const n = Math.max(
    14,
    Math.ceil(
      Math.max(
        Math.hypot(pB[0] - pA[0], pB[1] - pA[1], pB[2] - pA[2]),
        Math.hypot(pC[0] - pA[0], pC[1] - pA[1], pC[2] - pA[2]),
        Math.hypot(pC[0] - pB[0], pC[1] - pB[1], pC[2] - pB[2])
      ) * 1.35
    )
  );
  for (let i = 0; i <= n; i += 1) {
    const u = i / n;
    w.strand(
      [
        [
          pA[0] + (pB[0] - pA[0]) * u,
          pA[1] + (pB[1] - pA[1]) * u,
          pA[2] + (pB[2] - pA[2]) * u,
        ],
        [
          pA[0] + (pC[0] - pA[0]) * u,
          pA[1] + (pC[1] - pA[1]) * u,
          pA[2] + (pC[2] - pA[2]) * u,
        ],
      ],
      color,
      r,
      mat
    );
  }
}

// 17. Frostwing Icedrake (`winged_drake`, 31 mesh bones, 4-fold frost wings [4,4], vs = 0.032m <= 0.036m colossal_megafauna)
const FROSTWING_SECTIONS = axialProfile([
  [-114, 35, 2.0, 2.0],
  [-90, 36, 4.6, 4.8],
  [-66, 39, 7.4, 7.6],
  [-42, 43, 10.8, 11.0],
  [-20, 46, 13.6, 13.2],
  [0, 48, 15.2, 14.8],
  [20, 52, 17.2, 16.8],
  [36, 58, 13.4, 13.8],
  [52, 69, 9.5, 10.0],
  [68, 80, 9.2, 9.0],
  [82, 84, 11.2, 10.2],
  [95, 83, 9.0, 7.8],
  [106, 80, 5.5, 4.6],
  [110, 79, 2.8, 2.5],
]);

function sculptFrostwingFourFoldWing(part, s, side, shades) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const cuts = [14, 33, 53, 72, 89];
  const chordAt = (u, along) =>
    Math.floor(
      Math.min(
        11 + 1.05 * (u - 15),
        4 + Math.pow(Math.max(0, 1 - (u - 14) / 75), 0.62) * (25 - 5 * Math.sin(Math.PI * along))
      )
    );
  const ridge = (u) => 60 + Math.round(7 * Math.sin((u - 15) * 0.04));
  const edge = (u) => 20 + Math.round(5 * Math.sin((u - 15) * 0.044) - 0.19 * (u - 15));

  for (let i = 0; i < 4; i += 1) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const prefix = `wing_${side}_`;
    part(
      prefix + names[i],
      i ? prefix + names[i - 1] : 'torso',
      [s * start, ridge(start), edge(start)],
      [s < 0 ? -end : start - 1, 38, -46],
      [s < 0 ? 1 - start : end, 84, 34],
      ({ point, rod }) => {
        for (let u = start - 1; u <= end; u += 1) {
          const along = (u - start) / (end - start);
          const chord = chordAt(u, along);
          const top = ridge(u);
          const front = edge(u);
          let prev = top;
          for (let z = 0; z <= chord; z += 1) {
            const camber = Math.max(0, Math.sin(Math.PI * along));
            const y = top - camber * ((4.5 * z) / Math.max(1, chord) + 2.6 * Math.sin((Math.PI * z) / Math.max(1, chord)));
            const tint =
              z < 3
                ? 0x284b78
                : z > chord - 3
                  ? 0x67e8f9
                  : z < chord * 0.42
                    ? ((u >> 2) & 1 ? 0x7dd3fc : 0x60a5fa)
                    : ((z >> 2) & 1 ? 0x2563eb : 0x1d4ed8);
            const next = Math.round(y);
            for (let j = Math.min(prev, next) - 1; j <= Math.max(prev, next); j += 1) {
              point(s * u, j, front - z, tint);
            }
            prev = next;
          }
        }
        rod(
          [
            [s * start, ridge(start), edge(start), 2.8],
            [s * end, ridge(end), edge(end), 1.5],
          ],
          shades.armorHex
        );
        const reach = chordAt(start, 0);
        rod(
          [
            [s * start, ridge(start), edge(start), 2.0],
            [s * (start + 3), ridge(start) - 2, edge(start) - reach + 3, 1.0],
          ],
          shades.ribHex
        );
        if (i === 2) {
          rod(
            [
              [s * start, ridge(start), edge(start), 2.4],
              [s * (start + 4), ridge(start) + 7, edge(start) + 6, 1.0],
            ],
            shades.clawHex
          );
        }
      }
    );
  }
}

function sculptFrostwingLimb(part, s, side, front, shades) {
  const name = `leg_${front ? 'F' : 'B'}${side}`;
  const z = front ? 22 : -22;
  const hip = [s * 14, front ? 49 : 45, z];
  const knee = [s * 20, 26, z + (front ? -8 : 8)];
  const ankle = [s * 19, 7, z + (front ? 0 : -5)];
  const loX = s < 0 ? -31 : 4;
  const hiX = s < 0 ? -4 : 31;

  part(
    `${name}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [loX, 18, z - 18],
    [hiX, 58, z + 18],
    ({ rod }) => {
      rod(
        [
          [...hip, front ? 7.2 : 8.6],
          [...knee, 5.4],
        ],
        shades.armorHex
      );
      rod(
        [
          [s * 18, 41, z, 4.4],
          [...knee, 3.6],
        ],
        shades.crestHex
      );
    }
  );
  part(
    `${name}_lower`,
    `${name}_upper`,
    knee,
    [loX, 3, z - 16],
    [hiX, 33, z + 16],
    ({ rod }) => {
      rod(
        [
          [...knee, 4.8],
          [...ankle, 3.8],
        ],
        shades.ribHex
      );
      rod(
        [
          [...knee, 2.8],
          [s * 22, 19, z - 3, 1.4],
        ],
        shades.crystalHex
      );
    }
  );
  part(
    `paw_${front ? 'F' : 'B'}${side}`,
    `${name}_lower`,
    ankle,
    [loX, 0, z - 14],
    [hiX, 12, z + 22],
    ({ point, rod }) => {
      rod(
        [
          [...ankle, 3.4],
          [s * 17, 4, ankle[2] + 5, 4.0],
        ],
        shades.ribHex
      );
      for (const dx of [-3, 0, 3]) {
        const tipX = Math.round(s * 17 + dx * 1.25);
        const tipZ = ankle[2] + 11 - Math.abs(dx);
        rod(
          [
            [s * 17 + dx, 4, ankle[2] + 5, 2.0],
            [tipX, 1, tipZ, 1.2],
          ],
          shades.clawHex
        );
        for (let px = -1; px <= 1; px += 1) {
          for (let pz = -1; pz <= 1; pz += 1) {
            point(tipX + px, 0, tipZ + pz, shades.clawHex);
          }
        }
      }
      for (let px = -2; px <= 2; px += 1) {
        for (let pz = -2; pz <= 4; pz += 1) {
          point(s * 17 + px, 0, ankle[2] + pz, shades.ribHex);
        }
      }
    }
  );
}

function buildFrostwingIcedrakeV3(id, ctx) {
  const vs = 0.035;
  const r = createV3ApexRig(id, vs, 'winged_drake', ctx, {
    motionProfile: APEX_W02_PART1_DESCRIPTORS.c7_apex_frostwing_icedrake.motionProfile,
    availableActions: APEX_W02_PART1_DESCRIPTORS.c7_apex_frostwing_icedrake.availableActions,
  });
  const part = sculptor(r);

  const dorsalArmor = qPaint('scale', 0x1e3a5f, 4);
  const flankScale = qPaint('scale', 0x3b76a8, 4);
  const bellyPlate = qPaint('ashlar', 0xdbeafe, 4);
  const frostCrystal = qPaint('glaze', 0x67e8f9, 4);
  const deepMembrane = qPaint('glaze', 0x2563eb, 4);
  const upperMembrane = qPaint('glaze', 0x7dd3fc, 4);

  const shades = {
    spar: dorsalArmor,
    crystal: frostCrystal,
    membraneUpper: upperMembrane,
    membraneDeep: deepMembrane,
    armorHex: 0x284b78,
    ribHex: 0x1e3a5f,
    crestHex: 0x60a5fa,
    crystalHex: 0x67e8f9,
    clawHex: 0xf1f5f9,
  };

  function drakeScales(x, y, z, v) {
    if (v < -0.48) return Math.floor(z / 6) % 3 === 0 ? 0xbfdbfe : bellyPlate(x, y, z);
    if (v > 0.74) return dorsalArmor(x, y, z);
    return flankScale(x, y, z);
  }

  const axialChain = [
    ['pelvis', 'root', -42, 3, -20],
    ['torso', 'pelvis', -2, 38, 0],
    ['neck_0', 'torso', 34, 54, 36],
    ['neck_1', 'neck_0', 50, 70, 52],
    ['tail_0', 'pelvis', -66, -38, -40],
    ['tail_1', 'tail_0', -90, -62, -64],
    ['tail_2', 'tail_1', -114, -86, -88],
  ];

  for (const [name, parent, from, to, pivot] of axialChain) {
    part(
      name,
      parent,
      [0, Math.round(FROSTWING_SECTIONS(pivot)[0]), pivot],
      [-23, 18, from - 7],
      [23, 104, to + 4],
      ({ loft, rod }) => {
        loft(FROSTWING_SECTIONS, from, to, drakeScales);
        for (let z = from + 6; z < to; z += 11) {
          const [cy, , ry] = FROSTWING_SECTIONS(z);
          const topY = cy + ry - 1;
          rod(
            [
              [0, topY - 1, z, 2.2],
              [0, topY + Math.min(9, ry * 0.72), z - 5, 1.0],
            ],
            shades.crystalHex
          );
        }
        if (name === 'tail_2') {
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 2, 36, -96, 2.2],
                [s * 14, 38, -109, 1.2],
              ],
              shades.crystalHex
            );
          }
        }
      }
    );
  }

  part('head', 'neck_1', [0, 80, 68], [-20, 68, 50], [20, 110, 111], ({ loft, rod }) => {
    loft(FROSTWING_SECTIONS, 67, 110, (x, y, z, v) => (y < 79 ? null : drakeScales(x, y, z, v)));
    rod(
      [
        [0, 91, 79, 2.6],
        [0, 104, 66, 1.1],
      ],
      shades.crystalHex
    );
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 7, 89, 79, 3.4],
          [s * 13, 100, 65, 2.2],
          [s * 17, 108, 52, 1.0],
        ],
        shades.clawHex
      );
      rod(
        [
          [s * 8, 85, 88, 2.3],
          [s * 12, 87, 76, 2.0],
        ],
        shades.armorHex
      );
      rod(
        [
          [s * 9, 84, 88, 1.6],
          [s * 11, 85, 84, 1.4],
        ],
        0x38bdf8
      );
    }
  });

  part('jaw', 'head', [0, 78, 72], [-14, 67, 67], [14, 84, 108], ({ loft, rod }) => {
    loft(FROSTWING_SECTIONS, 67, 106, (x, y, z, v) =>
      y >= 79 ? null : v < -0.55 ? 0xe0f2fe : shades.ribHex
    );
    for (const s of [-1, 1]) {
      for (let z = 83; z <= 99; z += 6) {
        const fx = s * (z > 92 ? 5 : 7);
        rod(
          [
            [fx, 78, z, 1.4],
            [fx, 82, z, 1.0],
          ],
          shades.clawHex
        );
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(
      'ear_' + side,
      'head',
      [s * 9, 86, 76],
      [s < 0 ? -22 : 5, 78, 60],
      [s < 0 ? -5 : 22, 98, 82],
      ({ rod }) => {
        rod(
          [
            [s * 9, 86, 76, 2.5],
            [s * 16, 92, 68, 1.8],
            [s * 19, 95, 62, 1.0],
          ],
          shades.crystalHex
        );
      }
    );
    sculptFrostwingFourFoldWing(part, s, side, shades);
    sculptFrostwingLimb(part, s, side, true, shades);
    sculptFrostwingLimb(part, s, side, false, shades);
  }

  return r.complete();
}

// 18. Icecrown Mammoth (quadruped, 24 mesh bones, vs = 0.035m <= 0.036m colossal_megafauna)
function buildIcecrownMammothV3(id, ctx) {
  const vs = 0.035;
  const r = createV3ApexRig(id, vs, 'quadruped', ctx, {
    motionProfile: APEX_W02_PART1_DESCRIPTORS.c7_apex_icecrown_mammoth.motionProfile,
    availableActions: APEX_W02_PART1_DESCRIPTORS.c7_apex_icecrown_mammoth.availableActions,
    solve(n, t, clip, _params, { beat, attack, stride }) {
      if (n.name === 'trunk_0') {
        n.rotation.x = -0.15 + 0.22 * Math.sin(2.2 * t) - 0.55 * attack + (clip === 'graze' ? 0.42 : 0);
        n.rotation.y = 0.16 * Math.sin(1.7 * t + stride);
      } else if (n.name === 'trunk_1') {
        n.rotation.x = 0.28 + 0.25 * Math.cos(2.6 * t) - 0.48 * attack;
      } else if (n.name === 'head' && clip === 'attack') {
        n.rotation.x = -0.38 * attack;
      } else if (n.name.startsWith('ear_')) {
        n.rotation.y = n.side * (0.18 + 0.14 * Math.sin(beat) + 0.32 * attack);
      }
    },
  });

  const wool = countershadePaint('fur', 0x6e472b, 0x52331c, 0x2e1a0d, 46, 23, 6);
  const snowWool = dualTonePaint('fur', 0x785135, 'fur', 0xdcebf7, 8, 6);
  const ivory = qPaint('endgrain', 0xf4efe2, 4);
  const ice = qPaint('glaze', 0x5fd0ff, 4);
  const darkHoof = qPaint('ashlar', 0x2a3340, 4);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 41, -22], [-21, 18, -45], [21, 66, 0], (w) => {
    w.ellipsoid(0, 41, -22, 17, 18.5, 20, wool);
    for (const s of [-1, 1]) {
      for (const z of [-36, -22, -10]) {
        sweepWorld(w, [[s * 15, 34, z], [s * 17, 20, z - 2]], 2.8, 1.4, wool);
      }
    }
  });

  r.worldBone('torso', 'pelvis', [0, 45, -3], [-24, 18, -9], [24, 82, 39], (w) => {
    w.ellipsoid(0, 46, 15, 20, 22, 23, wool);
    w.ellipsoid(0, 64, 21, 14, 13, 15, snowWool);
    for (const s of [-1, 1]) {
      for (const z of [0, 14, 28]) {
        sweepWorld(w, [[s * 18, 34, z], [s * 20, 20, z + 1]], 3.0, 1.4, wool);
      }
    }
    for (const z of [6, 18, 28]) {
      sweepWorld(w, [[0, 71, z], [0, 80, z - 4]], 2.6, 1.0, ice);
    }
  });

  r.worldBone('neck_0', 'torso', [0, 51, 35], [-16, 34, 30], [16, 70, 50], (w) => {
    sweepWorld(w, [[0, 51, 33], [0, 55, 47]], 13.5, 12, snowWool);
  });

  r.worldBone('head', 'neck_0', [0, 55, 47], [-28, 31, 42], [28, 98, 106], (w) => {
    w.ellipsoid(0, 58, 56, 12.5, 15, 11.5, snowWool);
    w.ellipsoid(0, 48, 62, 9.5, 8.8, 8.5, wool);
    sweepWorld(w, [[0, 71, 56], [0, 96, 49]], 3.5, 1.1, ice);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 5, 70, 55], [s * 12, 89, 47]], 2.8, 1.0, ice);
      sweepWorld(w, [[s * 8, 66, 53], [s * 17, 81, 45]], 2.3, 0.9, ice);
      w.ellipsoid(s * 11, 56, 60, 1.8, 2.0, 2.2, 0xffd166);
      sweepWorld(
        w,
        [
          [s * 8, 44, 61],
          [s * 16, 35, 78],
          [s * 22, 41, 94],
          [s * 18, 63, 102],
        ],
        4.2,
        1.3,
        ivory
      );
      sweepWorld(
        w,
        [[s * 20, 48, 97], [s * 18, 68, 102]],
        1.7,
        0.9,
        ice
      );
    }
  });

  r.worldBone('jaw', 'head', [0, 41, 53], [-9, 33, 50], [9, 45, 68], (w) => {
    w.ellipsoid(0, 39, 59, 6.8, 3.8, 6.8, wool);
  });

  r.worldBone('trunk_0', 'head', [0, 47, 65], [-7, 23, 62], [7, 52, 80], (w) => {
    sweepWorld(w, [[0, 47, 65], [0, 36, 72], [0, 25, 75]], 5.2, 3.8, wool);
  });

  r.worldBone('trunk_1', 'trunk_0', [0, 25, 75], [-6, 8, 68], [6, 29, 87], (w) => {
    sweepWorld(w, [[0, 25, 75], [0, 13, 80], [0, 11, 72]], 3.6, 2.1, wool);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      'ear_' + side,
      'head',
      [s * 12, 58, 51],
      [s < 0 ? -28 : 9, 39, 38],
      [s < 0 ? -9 : 28, 68, 55],
      (w) => {
        sheetWorld(
          w,
          [s * 12, 58, 51],
          [s * 26, 63, 42],
          [s * 24, 41, 44],
          wool,
          1.5
        );
      }
    );

    for (const front of [true, false]) {
      const key = 'leg_' + (front ? 'F' : 'B') + side;
      const lx = s * (front ? 14 : 12);
      const lz = front ? 21 : -22;
      const topY = front ? 37 : 35;
      r.worldBone(
        key + '_upper',
        front ? 'torso' : 'pelvis',
        [lx, topY, lz],
        [lx - 8, 17, lz - 9],
        [lx + 8, topY + 5, lz + 9],
        (w) => {
          sweepWorld(w, [[lx, topY + 2, lz], [lx, 19, lz + (front ? -2 : 2)]], 6.4, 5.2, wool);
        }
      );
      r.worldBone(
        key + '_lower',
        key + '_upper',
        [lx, 19, lz + (front ? -2 : 2)],
        [lx - 7, 4, lz - 8],
        [lx + 7, 23, lz + 8],
        (w) => {
          sweepWorld(w, [[lx, 20, lz + (front ? -2 : 2)], [lx, 6, lz]], 5.0, 4.6, snowWool);
        }
      );
      r.worldBone(
        'foot_' + (front ? 'F' : 'B') + side,
        key + '_lower',
        [lx, 6, lz],
        [lx - 8, 0, lz - 8],
        [lx + 8, 8, lz + 11],
        (w) => {
          w.ellipsoid(lx, 3.6, lz + 1, 6.0, 3.6, 6.6, darkHoof);
          for (const tx of [-3, 0, 3]) {
            w.ellipsoid(lx + tx, 2.0, lz + 6, 1.6, 1.8, 2.2, ivory);
          }
        }
      );
    }
  }

  r.worldBone('tail_0', 'pelvis', [0, 39, -41], [-5, 28, -52], [5, 43, -38], (w) => {
    sweepWorld(w, [[0, 39, -41], [0, 31, -49]], 3.4, 2.6, wool);
  });
  r.worldBone('tail_1', 'tail_0', [0, 31, -49], [-5, 19, -58], [5, 34, -46], (w) => {
    sweepWorld(w, [[0, 31, -49], [0, 21, -55]], 2.6, 2.1, wool);
  });
  r.worldBone('tail_2', 'tail_1', [0, 21, -55], [-5, 10, -63], [5, 24, -52], (w) => {
    sweepWorld(w, [[0, 21, -55], [0, 13, -60]], 3.0, 1.7, snowWool);
  });

  return r.complete();
}

// 19. Avalanche Sabertooth (`quadruped`, 22 bones, vs = 0.022m <= 0.025m large_beast)
function buildAvalancheSabertoothV3(id, ctx) {
  const vs = 0.022;
  const r = createV3ApexRig(id, vs, 'quadruped', ctx, {
    motionProfile: APEX_W02_PART1_DESCRIPTORS.c7_apex_avalanche_sabertooth.motionProfile,
    availableActions: APEX_W02_PART1_DESCRIPTORS.c7_apex_avalanche_sabertooth.availableActions,
    solve(n, _t, clip, _params, { attack, swing, stride }) {
      if (n.name === 'jaw' && clip === 'attack') {
        n.rotation.x = 0.78 * attack;
      } else if (n.name.startsWith('paw_')) {
        n.rotation.x = -stride * 0.42 * swing + 0.25 * attack;
      }
    },
  });

  const rosetteFur = (x, y, z) => {
    if (y < 34) return paint('fur', 0xf2f7fc)(x, y, z);
    const spot = Math.sin(x * 0.26) * Math.cos(z * 0.22 + y * 0.14);
    if (spot > 0.52) return paint('fur', 0x364356)(x, y, z);
    return paint('fur', 0xc9d6e5)(x, y, z);
  };
  const slateFur = paint('fur', 0x5c6f87);
  const fang = paint('endgrain', 0xf8fcff);
  const frost = paint('glaze', 0x4cc9ff);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 44, -32], [-18, 28, -56], [18, 66, -8], (w) => {
    w.ellipsoid(0, 44, -32, 15, 15, 22, rosetteFur);
    for (const z of [-44, -28]) {
      sweepWorld(w, [[0, 56, z], [0, 64, z - 4]], 2.4, 0.9, frost, 'frost_spine');
    }
  });

  r.worldBone('torso', 'pelvis', [0, 46, -12], [-22, 26, -18], [22, 72, 38], (w) => {
    w.ellipsoid(0, 46, 12, 18, 18, 25, rosetteFur);
    for (const z of [-4, 10, 24]) {
      sweepWorld(w, [[0, 60, z], [0, 70, z - 5]], 2.8, 1.0, frost, 'frost_spine');
    }
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 14, 54, 20], [s * 20, 66, 12]], 2.6, 1.0, frost, 'frost_spine');
    }
  });

  r.worldBone('neck_0', 'torso', [0, 50, 34], [-15, 36, 30], [15, 66, 52], (w) => {
    sweepWorld(w, [[0, 49, 33], [0, 54, 49]], 13, 11.5, rosetteFur);
  });

  r.worldBone('head', 'neck_0', [0, 54, 48], [-19, 25, 44], [19, 69, 76], (w) => {
    w.ellipsoid(0, 55, 57, 13, 11, 12, rosetteFur);
    w.ellipsoid(0, 51, 68, 9, 7, 8, rosetteFur);
    w.ellipsoid(0, 53, 74, 4, 2.5, 2.5, 0x1e293b);
    for (const s of [-1, 1]) {
      // Cheek fur ruffs, icy predator eyes & long curved serrated saber-fangs
      sweepWorld(w, [[s * 11, 52, 56], [s * 17, 47, 51]], 3.8, 1.6, rosetteFur);
      w.ellipsoid(s * 9, 57, 64, 2.0, 2.2, 2.6, 0x38bdf8, 'frost_spine');
      sweepWorld(
        w,
        [[s * 6, 48, 67], [s * 7, 36, 69], [s * 6, 27, 66]],
        2.8,
        1.0,
        fang
      );
    }
    // Sealed pharyngeal throat back-wall, upper palate & incisor row
    w.ellipsoid(0, 48, 54, 6.2, 4.4, 3.8, 0x2a1016);
    w.ellipsoid(0, 47, 62, 5.8, 1.8, 6.2, 0x7d2934);
    for (const tx of [-3, 0, 3]) {
      w.strand([[tx, 46, 71], [tx, 44, 71]], fang, 0.9);
    }
  });

  r.worldBone('jaw', 'head', [0, 45, 53], [-10, 37, 50], [10, 48, 71], (w) => {
    w.ellipsoid(0, 43, 60, 7.2, 3.8, 9.5, slateFur);
    w.ellipsoid(0, 44, 54, 5.2, 2.2, 3.4, 0x2a1016);
    w.ellipsoid(0, 44.5, 61, 4.2, 1.4, 7.2, 0xa83848);
    for (const s of [-1, 1]) {
      w.strand([[s * 5, 45, 67], [s * 5, 48, 67]], fang, 1.0);
    }
    for (const tx of [-3, 0, 3]) {
      w.strand([[tx, 45, 68], [tx, 47, 68]], fang, 0.8);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      `ear_${side}`,
      'head',
      [s * 9, 63, 53],
      [s < 0 ? -18 : 6, 60, 45],
      [s < 0 ? -6 : 18, 76, 56],
      (w) => {
        sweepWorld(w, [[s * 9, 63, 53], [s * 15, 74, 48]], 3.4, 1.1, slateFur);
      }
    );

    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const lx = s * (front ? 14 : 13);
      const lz = front ? 24 : -32;
      const bendZ = lz + (front ? -7 : 8);
      r.worldBone(
        `${key}_upper`,
        front ? 'torso' : 'pelvis',
        [lx, 42, lz],
        [lx - 8, 20, Math.min(lz, bendZ) - 7],
        [lx + 8, 48, Math.max(lz, bendZ) + 7],
        (w) => {
          sweepWorld(w, [[lx, 44, lz], [lx, 23, bendZ]], 6.8, 4.8, rosetteFur);
        }
      );
      r.worldBone(
        `${key}_lower`,
        `${key}_upper`,
        [lx, 23, bendZ],
        [lx - 7, 4, Math.min(lz + 2, bendZ) - 6],
        [lx + 7, 27, Math.max(lz + 2, bendZ) + 6],
        (w) => {
          sweepWorld(w, [[lx, 24, bendZ], [lx, 6, lz + 2]], 4.6, 3.6, slateFur);
        }
      );
      r.worldBone(
        `paw_${front ? 'F' : 'B'}${side}`,
        `${key}_lower`,
        [lx, 6, lz + 2],
        [lx - 8, 0, lz - 5],
        [lx + 8, 9, lz + 15],
        (w) => {
          w.ellipsoid(lx, 4, lz + 4, 5.8, 3.8, 6.5, rosetteFur);
          for (const tx of [-3, 0, 3]) {
            sweepWorld(w, [[lx + tx, 3, lz + 9], [lx + tx, 1, lz + 13]], 1.5, 0.9, frost, 'frost_spine');
          }
        }
      );
    }
  }

  r.worldBone('tail_0', 'pelvis', [0, 44, -52], [-6, 32, -76], [6, 48, -49], (w) => {
    sweepWorld(w, [[0, 44, -52], [0, 35, -73]], 4.4, 3.6, rosetteFur);
  });
  r.worldBone('tail_1', 'tail_0', [0, 35, -73], [-6, 24, -96], [6, 39, -70], (w) => {
    sweepWorld(w, [[0, 35, -73], [0, 27, -93]], 3.6, 3.0, rosetteFur);
  });
  r.worldBone('tail_2', 'tail_1', [0, 27, -93], [-6, 22, -114], [6, 35, -90], (w) => {
    sweepWorld(w, [[0, 27, -93], [0, 31, -111]], 3.0, 2.4, slateFur);
  });

  return r.complete();
}

// 20. Sandstorm Hornwhale (`serpentine_aquatic`, 12 bones, vs = 0.034m <= 0.036m colossal_megafauna)
function buildSandstormHornwhaleV3(id, ctx) {
  const vs = 0.034;
  const r = createV3ApexRig(id, vs, 'serpentine_aquatic', ctx, {
    motionProfile: APEX_W02_PART1_DESCRIPTORS.c7_apex_sandstorm_hornwhale.motionProfile,
    availableActions: APEX_W02_PART1_DESCRIPTORS.c7_apex_sandstorm_hornwhale.availableActions,
    solve(n, t, clip, _params, { beat, attack, stride }) {
      if (n.name.startsWith('fluke_')) {
        n.rotation.x = 0.24 * Math.sin(t * (2.5 + stride * 5)) + 0.32 * attack;
      } else if (n.name.startsWith('fin_')) {
        n.rotation.z = n.side * (0.16 + (clip === 'swim' ? 0.42 : 0.24 * stride) * Math.sin(beat));
      }
    },
  });

  const duneHide = countershadePaint('scale', 0x783912, 0xb8621b, 0xf5d78e, 26, 18);
  const sandArmor = dualTonePaint('ashlar', 0x5e2c0d, 'scale', 0x9c4d14, 5);
  const sandGold = paint('metal', 0xe3a72f);
  const hornIvory = paint('endgrain', 0xf4dca2);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('body', 'root', [0, 26, 0], [-29, 0, -46], [29, 54, 46], (w) => {
    w.ellipsoid(0, 25, 0, 26, 23, 44, duneHide);
    // Armored desert dorsal ridge & blowhole crest (grounded belly skids touch y = 0..4)
    w.ellipsoid(0, 5, 4, 18, 5, 32, duneHide);
    w.ellipsoid(0, 46, 20, 6, 4, 8, sandGold, 'whale_gold');
    for (let z = -30; z <= 12; z += 14) {
      sweepWorld(w, [[0, 44, z], [0, 53, z - 5]], 3.6, 1.3, sandArmor);
    }
  });

  r.worldBone('neck_0', 'body', [0, 26, 40], [-23, 8, 35], [23, 46, 58], (w) => {
    w.ellipsoid(0, 26, 47, 21, 17, 11, duneHide);
  });

  r.worldBone('head', 'neck_0', [0, 27, 55], [-21, 15, 50], [21, 49, 136], (w) => {
    w.ellipsoid(0, 28, 68, 19, 14, 18, sandArmor);
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 17, 28, 66, 2.4, 2.4, 3.0, 0x38bdf8, 'whale_gold');
    }
    // Colossal helical sand-piercing drill horn projecting forward!
    const hornPts = [];
    for (let i = 0; i <= 14; i += 1) {
      const u = i / 14;
      hornPts.push([
        Math.cos(u * Math.PI * 4) * 2.2 * (1 - u),
        30 + u * 14,
        80 + u * 54,
      ]);
    }
    sweepWorld(w, hornPts, 8.2, 1.3, hornIvory);
    sweepWorld(
      w,
      hornPts.map(([hx, hy, hz], idx) => [hx + Math.sin(idx) * 2.2, hy + 1.2, hz]),
      2.4,
      0.9,
      sandGold,
      'whale_gold'
    );
    // Sealed pharyngeal throat back-wall, upper palate & baleen tooth plates
    w.ellipsoid(0, 21, 56, 11.5, 6.5, 5.0, 0x2e1412);
    w.ellipsoid(0, 20, 67, 10.5, 2.2, 11.0, 0x7c2d26);
    for (const s of [-1, 1]) {
      for (const tz of [60, 66, 72, 78]) {
        sweepWorld(w, [[s * 11, 20, tz], [s * 11, 17, tz]], 1.4, 0.9, hornIvory);
      }
    }
  });

  r.worldBone('jaw', 'head', [0, 16, 56], [-16, 6, 52], [16, 21, 83], (w) => {
    w.ellipsoid(0, 14, 67, 14, 5.5, 15, hornIvory);
    w.ellipsoid(0, 16, 56, 10.0, 3.2, 4.5, 0x2e1412);
    w.ellipsoid(0, 16.5, 66, 8.8, 2.4, 11.5, 0xa8433c);
    for (const s of [-1, 1]) {
      for (const tz of [62, 68, 74]) {
        sweepWorld(w, [[s * 10, 16, tz], [s * 10, 18.5, tz]], 1.3, 0.8, hornIvory);
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      `fin_${side}`,
      'body',
      [s * 23, 15, 16],
      [s < 0 ? -78 : 20, 3, -18],
      [s < 0 ? -20 : 78, 22, 26],
      (w) => {
        sheetWorld(
          w,
          [s * 23, 15, 22],
          [s * 75, 8, -14],
          [s * 23, 13, -4],
          sandArmor,
          2.2
        );
      }
    );
  }

  r.worldBone('tail_0', 'body', [0, 24, -42], [-18, 10, -70], [18, 40, -38], (w) => {
    sweepWorld(w, [[0, 24, -41], [0, 23, -67]], 16, 11.5, duneHide);
  });
  r.worldBone('tail_1', 'tail_0', [0, 23, -67], [-13, 12, -92], [13, 36, -63], (w) => {
    sweepWorld(w, [[0, 23, -66], [0, 21, -89]], 11.5, 7.5, duneHide);
  });
  r.worldBone('tail_2', 'tail_1', [0, 21, -89], [-10, 13, -108], [10, 30, -85], (w) => {
    sweepWorld(w, [[0, 21, -88], [0, 20, -105]], 7.5, 5.2, sandArmor);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      `fluke_${side}`,
      'tail_2',
      [s * 4, 20, -103],
      [s < 0 ? -48 : 1, 15, -130],
      [s < 0 ? -1 : 48, 25, -98],
      (w) => {
        sheetWorld(
          w,
          [s * 3, 20, -100],
          [s * 46, 20, -127],
          [s * 3, 20, -114],
          sandArmor,
          1.8
        );
      }
    );
  }

  return r.complete();
}

// 21. Goldplate Scorpking (`arachnid`, 22 bones >= 18, vs = 0.030m <= 0.036m colossal_megafauna)
function buildGoldplateScorpkingV3(id, ctx) {
  const vs = 0.030;
  const r = createV3ApexRig(id, vs, 'arachnid', ctx, {
    motionProfile: APEX_W02_PART1_DESCRIPTORS.c7_apex_goldplate_scorpking.motionProfile,
    availableActions: APEX_W02_PART1_DESCRIPTORS.c7_apex_goldplate_scorpking.availableActions,
    solve(n, t, clip, _params, { beat, attack, stride, swing }) {
      if (n.name.startsWith('tail_') || n.name === 'stinger') {
        const idx = n.name === 'stinger' ? 5 : Number(n.name.slice(5));
        n.rotation.x =
          0.08 * Math.sin(2.4 * t - idx * 0.4) +
          0.32 * attack +
          (clip === 'scuttle' ? 0.14 * Math.sin(beat) : 0);
        n.rotation.y = 0.08 * stride * Math.sin(beat - idx * 0.5);
      } else if (n.name.startsWith('leg_')) {
        n.rotation.y = n.side * stride * 0.42 * swing;
        n.rotation.z = n.side * (clip === 'scuttle' ? 0.34 : 0.18 * stride) * Math.cos(beat + n.phase);
      } else if (n.name.startsWith('claw_')) {
        n.rotation.y = n.side * (0.14 - 0.52 * attack + 0.1 * Math.sin(3 * t));
      }
    },
  });

  const goldPlate = dualTonePaint('metal', 0xebb028, 'scale', 0xc27816, 4);
  const darkChitin = paint('ashlar', 0x4f2a10);
  const bronzeJoint = paint('scale', 0x8f4e14);
  const venomAmber = paint('glaze', 0xff451a);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('body', 'root', [0, 22, 0], [-26, 10, -38], [26, 38, 46], (w) => {
    // Segmented gilded scorpion prosoma & mesosoma armor plates
    for (let seg = -2; seg <= 2; seg += 1) {
      w.ellipsoid(0, 23, seg * 12, 23 - Math.abs(seg) * 2.5, 11, 10, goldPlate);
    }
    w.ellipsoid(0, 17, 0, 18, 6, 32, darkChitin);
    // Glowing cyan ocelli & front chelicerae
    w.ellipsoid(0, 31, 28, 3.5, 2.5, 4.0, 0x38bdf8, 'scorp_glow');
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 12, 26, 36, 2.2, 2.2, 2.6, 0x38bdf8, 'scorp_glow');
      sweepWorld(w, [[s * 5, 21, 35], [s * 4, 19, 44]], 3.2, 1.4, darkChitin);
    }
  });

  // 8 Articulated desert-striding scorpion legs (4 pairs, grounded at y = 0)
  const legZs = [20, 7, -6, -19];
  for (let i = 0; i < 4; i += 1) {
    const lz = legZs[i];
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'L' : 'R';
      const hipX = s * 20;
      const kneeX = s * 42;
      const tipX = s * 54;
      r.worldBone(
        `leg_${side}${i + 1}`,
        'body',
        [hipX, 21, lz],
        [Math.min(hipX, tipX) - 4, 0, lz - 7],
        [Math.max(hipX, tipX) + 4, 36, lz + 9],
        (w) => {
          sweepWorld(w, [[hipX, 21, lz], [kneeX, 32, lz - 1]], 3.8, 2.8, bronzeJoint);
          sweepWorld(w, [[kneeX, 32, lz - 1], [tipX, 1, lz + 3]], 2.8, 1.3, darkChitin);
        }
      );
    }
  }

  // Twin colossal gilded Great-Chela pincer arms (6 bones)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      `arm_${side}_upper`,
      'body',
      [s * 18, 23, 30],
      [s < 0 ? -42 : 14, 16, 26],
      [s < 0 ? -14 : 42, 32, 60],
      (w) => {
        sweepWorld(w, [[s * 18, 23, 30], [s * 36, 25, 56]], 5.2, 5.6, bronzeJoint);
      }
    );
    r.worldBone(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [s * 36, 25, 56],
      [s < 0 ? -48 : 20, 15, 52],
      [s < 0 ? -20 : 48, 39, 96],
      (w) => {
        // Bulbous gilded tower-shield chela palm + fixed outer crusher jaw
        w.ellipsoid(s * 35, 27, 68, 10, 9.5, 13, goldPlate);
        sweepWorld(w, [[s * 38, 28, 76], [s * 32, 28, 94]], 4.8, 1.4, goldPlate);
      }
    );
    r.worldBone(
      `claw_${side}`,
      `arm_${side}_lower`,
      [s * 30, 24, 73],
      [s < 0 ? -36 : 18, 18, 69],
      [s < 0 ? -18 : 36, 30, 94],
      (w) => {
        sweepWorld(w, [[s * 30, 24, 73], [s * 24, 25, 92]], 4.0, 1.3, darkChitin);
      }
    );
  }

  // 6 Overhead arched metasoma scorpion tail segments + amber venom stinger
  const tailJoints = [
    [0, 25, -35],
    [0, 44, -54],
    [0, 68, -58],
    [0, 90, -44],
    [0, 104, -20],
    [0, 105, 4],
  ];
  for (let i = 0; i < 5; i += 1) {
    const p0 = tailJoints[i];
    const p1 = tailJoints[i + 1];
    r.worldBone(
      `tail_${i}`,
      i === 0 ? 'body' : `tail_${i - 1}`,
      p0,
      [
        -10,
        Math.min(p0[1], p1[1]) - 8,
        Math.min(p0[2], p1[2]) - 8,
      ],
      [
        10,
        Math.max(p0[1], p1[1]) + 8,
        Math.max(p0[2], p1[2]) + 8,
      ],
      (w) => {
        sweepWorld(w, [p0, p1], 6.8 - i * 0.5, 6.2 - i * 0.5, goldPlate);
      }
    );
  }
  r.worldBone('stinger', 'tail_4', [0, 105, 4], [-10, 84, -4], [10, 115, 28], (w) => {
    w.ellipsoid(0, 104, 10, 7.5, 7.0, 8.8, venomAmber, 'scorp_glow');
    sweepWorld(w, [[0, 102, 16], [0, 87, 25]], 3.2, 0.9, darkChitin);
  });

  return r.complete();
}

// 22. Redsand Frilldrake (`quadruped`, 22 bones, vs = 0.024m <= 0.025m large_beast)
function buildRedsandFrilldrakeV3(id, ctx) {
  const vs = 0.024;
  const r = createV3ApexRig(id, vs, 'quadruped', ctx, {
    motionProfile: APEX_W02_PART1_DESCRIPTORS.c7_apex_redsand_frilldrake.motionProfile,
    availableActions: APEX_W02_PART1_DESCRIPTORS.c7_apex_redsand_frilldrake.availableActions,
    solve(n, t, clip, _params, { beat, attack }) {
      if (n.name.startsWith('ear_')) {
        // Deployed threat neck-frill fans pulse and flare wide on attack/run!
        n.rotation.y = n.side * (-0.18 + 0.16 * Math.sin(3.5 * t) + 0.42 * attack);
        n.rotation.z = n.side * (0.12 + (clip === 'run' ? 0.22 * Math.sin(beat) : 0));
      }
    },
  });

  const drakeScale = countershadePaint('scale', 0x7c2d12, 0xc2410c, 0xf5d0a9, 32, 16);
  const frillFan = (x, y, z) => {
    const rad = Math.hypot(x, y - 50);
    if (Math.abs(rad - 44) < 4) return paint('silk', 0xfacc15)(x, y, z);
    return ((Math.floor(rad / 5) + (y >> 2)) & 1)
      ? paint('silk', 0xdc2626)(x, y, z)
      : paint('scale', 0xf97316)(x, y, z);
  };
  const hornBone = paint('endgrain', 0xf5deb3);
  const darkClaw = paint('ashlar', 0x3b180c);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 28, -30], [-18, 14, -52], [18, 48, -8], (w) => {
    w.ellipsoid(0, 28, -30, 15, 13, 20, drakeScale);
    for (const z of [-42, -26]) {
      sweepWorld(w, [[0, 39, z], [0, 46, z - 4]], 2.2, 0.9, hornBone);
    }
  });

  r.worldBone('torso', 'pelvis', [0, 30, -10], [-21, 14, -16], [21, 52, 36], (w) => {
    w.ellipsoid(0, 30, 10, 18, 14, 24, drakeScale);
    for (const z of [-2, 10, 22]) {
      sweepWorld(w, [[0, 42, z], [0, 50, z - 4]], 2.4, 0.9, hornBone);
    }
  });

  r.worldBone('neck_0', 'torso', [0, 35, 32], [-13, 24, 28], [13, 54, 52], (w) => {
    sweepWorld(w, [[0, 33, 31], [0, 47, 48]], 11, 9.5, drakeScale);
  });

  r.worldBone('head', 'neck_0', [0, 48, 48], [-15, 38, 44], [15, 64, 78], (w) => {
    w.ellipsoid(0, 49, 59, 11, 9, 13, drakeScale);
    w.ellipsoid(0, 47, 71, 6.5, 5.5, 7.5, drakeScale);
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 9, 52, 61, 2.0, 2.2, 2.6, 0xfacc15, 'frill_glow');
      sweepWorld(w, [[s * 7, 54, 53], [s * 12, 62, 46]], 2.4, 0.9, hornBone);
      for (const fz of [61, 66, 71, 75]) {
        sweepWorld(w, [[s * 5, 44, fz], [s * 5, 41.5, fz]], 1.1, 0.7, hornBone);
      }
    }
    // Sealed pharyngeal throat back-wall & upper palate
    w.ellipsoid(0, 44, 53, 6.2, 4.2, 3.8, 0x2c1114);
    w.ellipsoid(0, 44, 63, 5.2, 1.6, 8.0, 0x852a28);
  });

  r.worldBone('jaw', 'head', [0, 42, 52], [-9, 34, 48], [9, 45, 74], (w) => {
    w.ellipsoid(0, 40, 61, 6.5, 3.2, 11, hornBone);
    w.ellipsoid(0, 41, 53, 5.0, 2.2, 3.5, 0x2c1114);
    w.ellipsoid(0, 41.5, 62, 3.8, 1.3, 8.5, 0xb83834);
    for (const s of [-1, 1]) {
      for (const fz of [62, 67, 72]) {
        sweepWorld(w, [[s * 4.5, 41.5, fz], [s * 4.5, 43.5, fz]], 1.0, 0.7, hornBone);
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    // Colossal deployed crimson-and-gold pleated threat neck-frill hood (`ear_L` / `ear_R`)
    r.worldBone(
      `ear_${side}`,
      'head',
      [s * 9, 48, 49],
      [s < 0 ? -68 : 6, 16, 40],
      [s < 0 ? -6 : 68, 88, 56],
      (w) => {
        const hub = [s * 9, 48, 49];
        const rTop = [s * 26, 85, 45];
        const rUpper = [s * 58, 72, 44];
        const rMid = [s * 65, 46, 45];
        const rLow = [s * 46, 19, 47];
        sheetWorld(w, hub, rTop, rUpper, frillFan, 1.2);
        sheetWorld(w, hub, rUpper, rMid, frillFan, 1.2);
        sheetWorld(w, hub, rMid, rLow, frillFan, 1.2);
        for (const tip of [rTop, rUpper, rMid, rLow]) {
          sweepWorld(w, [hub, tip], 2.2, 0.9, hornBone);
        }
      }
    );

    // Splayed reptile desert-runner limbs
    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const hipX = s * (front ? 15 : 13);
      const kneeX = s * (front ? 29 : 27);
      const lz = front ? 22 : -30;
      r.worldBone(
        `${key}_upper`,
        front ? 'torso' : 'pelvis',
        [hipX, 26, lz],
        [Math.min(hipX, kneeX) - 6, 15, lz - 8],
        [Math.max(hipX, kneeX) + 6, 32, lz + 8],
        (w) => {
          sweepWorld(w, [[hipX, 27, lz], [kneeX, 19, lz + (front ? -3 : 3)]], 5.6, 4.4, drakeScale);
        }
      );
      r.worldBone(
        `${key}_lower`,
        `${key}_upper`,
        [kneeX, 19, lz + (front ? -3 : 3)],
        [kneeX - 6, 3, lz - 8],
        [kneeX + 6, 23, lz + 8],
        (w) => {
          sweepWorld(w, [[kneeX, 20, lz + (front ? -3 : 3)], [kneeX, 5, lz]], 4.2, 3.2, drakeScale);
        }
      );
      r.worldBone(
        `foot_${front ? 'F' : 'B'}${side}`,
        `${key}_lower`,
        [kneeX, 5, lz],
        [kneeX - 8, 0, lz - 5],
        [kneeX + 8, 8, lz + 15],
        (w) => {
          w.ellipsoid(kneeX, 3.5, lz + 3, 5.2, 3.2, 5.8, drakeScale);
          for (const tx of [-4, 0, 4]) {
            sweepWorld(w, [[kneeX + tx, 2, lz + 7], [kneeX + tx, 1, lz + 13]], 1.4, 0.9, darkClaw);
          }
        }
      );
    }
  }

  r.worldBone('tail_0', 'pelvis', [0, 26, -48], [-10, 16, -78], [10, 34, -45], (w) => {
    sweepWorld(w, [[0, 26, -48], [0, 20, -75]], 8.2, 5.6, drakeScale);
  });
  r.worldBone('tail_1', 'tail_0', [0, 20, -75], [-8, 12, -104], [8, 26, -72], (w) => {
    sweepWorld(w, [[0, 20, -75], [0, 15, -101]], 5.6, 3.6, drakeScale);
  });
  r.worldBone('tail_2', 'tail_1', [0, 15, -101], [-6, 10, -128], [6, 20, -98], (w) => {
    sweepWorld(w, [[0, 15, -101], [0, 13, -125]], 3.6, 1.4, hornBone);
  });

  return r.complete();
}

// 23. Riptide Seawyrm (`serpentine_aquatic`, continuous AnatomyLoft unimodal profile, 18 mesh bones, vs = 0.032m)
const SEAWYRM_SECTIONS = axialProfile([
  [-116, 15, 3.2, 3.2],
  [-94, 15, 5.4, 5.2],
  [-70, 16, 8.0, 7.8],
  [-44, 18, 10.8, 10.5],
  [-16, 21, 13.6, 13.2],
  [10, 24, 16.2, 15.6],
  [33, 33, 13.4, 13.0],
  [50, 50, 11.2, 10.8],
  [64, 65, 9.8, 9.0],
  [78, 67, 7.6, 6.8],
  [90, 66, 3.6, 3.2],
]);

function buildRiptideSeawyrmV3(id, ctx) {
  const vs = 0.032;
  const r = createV3ApexRig(id, vs, 'serpentine_aquatic', ctx, {
    motionProfile: APEX_W02_PART1_DESCRIPTORS.c7_apex_riptide_seawyrm.motionProfile,
    availableActions: APEX_W02_PART1_DESCRIPTORS.c7_apex_riptide_seawyrm.availableActions,
  });
  const part = sculptor(r);

  const dorsalAzure = qPaint('scale', 0x0b3b5c, 3);
  const flankCyan = qPaint('scale', 0x0284c7, 3);
  const pearlBelly = qPaint('scale', 0xdcf4ff, 3);
  const vortexFin = dualTonePaint('glaze', 0x06b6d4, 'feather', 0x7dd3fc, 4, 2);

  function wyrmSkin(x, y, z, v) {
    if (v < -0.42) return pearlBelly(x, y, z);
    if (v > 0.45) return dorsalAzure(x, y, z);
    return flankCyan(x, y, z);
  }

  const axialChain = [
    ['body', 'root', -18, 35, 10],
    ['neck_0', 'body', 32, 52, 33],
    ['neck_1', 'neck_0', 49, 65, 50],
    ['segment_0', 'body', -46, -15, -16],
    ['segment_1', 'segment_0', -72, -43, -44],
    ['tail_0', 'segment_1', -96, -69, -70],
    ['tail_1', 'tail_0', -110, -93, -94],
    ['tail_2', 'tail_1', -116, -107, -108],
  ];

  for (const [name, parent, from, to, pivot] of axialChain) {
    const [pCy] = SEAWYRM_SECTIONS(pivot);
    part(
      name,
      parent,
      [0, Math.round(pCy), pivot],
      [-20, 4, from - 2],
      [20, 80, to + 2],
      ({ loft }) => {
        loft(SEAWYRM_SECTIONS, from, to, wyrmSkin);
      }
    );
  }

  part('head', 'neck_1', [0, 65, 64], [-14, 54, 62], [14, 78, 92], ({ loft, point }) => {
    loft(SEAWYRM_SECTIONS, 63, 90, (x, y, z, v) => {
      const [cy] = SEAWYRM_SECTIONS(z);
      if (y < Math.round(cy - 1)) return null;
      return wyrmSkin(x, y, z, v);
    });
    for (const s of [-1, 1]) {
      for (let dz = -1; dz <= 1; dz += 1) {
        point(s * 8, 69, 73 + dz, 0x22d3ee);
      }
    }
  });

  part('jaw', 'head', [0, 62, 65], [-12, 53, 62], [12, 67, 90], ({ loft }) => {
    loft(SEAWYRM_SECTIONS, 63, 88, (x, y, z) => {
      const [cy] = SEAWYRM_SECTIONS(z);
      if (y >= Math.round(cy - 1)) return null;
      return 0xe6f7ff;
    });
  });

  // Dedicated non-axial dorsal storm-fin crest
  part('dorsal', 'body', [0, 38, 12], [-4, 34, -14], [4, 74, 30], ({ point, rod }) => {
    rod(
      [
        [0, 37, 28, 2.2],
        [0, 71, 4, 1.1],
      ],
      0xe6f7ff
    );
    for (let u = 0; u <= 40; u += 1) {
      const t = u / 40;
      const topZ = Math.round(28 - 24 * t);
      const topY = Math.round(37 + 34 * t);
      const baseZ = Math.round(28 - 40 * t);
      const baseY = 36;
      const steps = Math.max(2, Math.abs(topY - baseY) + Math.abs(topZ - baseZ));
      for (let k = 0; k <= steps; k += 1) {
        const w = k / steps;
        const py = Math.round(baseY + (topY - baseY) * w);
        const pz = Math.round(baseZ + (topZ - baseZ) * w);
        point(0, py, pz, vortexFin(0, py, pz));
        point(1, py, pz, vortexFin(1, py, pz));
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    // Flared sea-dragon gill-fin fans & swept pearl horns on dedicated non-axial frill bones
    part(
      `frill_${side}`,
      'head',
      [s * 8, 67, 66],
      [s < 0 ? -35 : 5, 56, 52],
      [s < 0 ? -5 : 35, 88, 70],
      ({ point, rod }) => {
        rod(
          [
            [s * 7, 71, 67, 2.2],
            [s * 15, 85, 55, 1.0],
          ],
          0xe6f7ff
        );
        for (let i = 0; i <= 24; i += 1) {
          const t = i / 24;
          const ox = Math.round(s * (8 + 24 * t));
          const yHi = Math.round(69 + 13 * t);
          const yLo = Math.round(65 - 7 * t);
          const fz = Math.round(66 - 9 * t);
          for (let py = yLo; py <= yHi; py += 1) {
            point(ox, py, fz, vortexFin(ox, py, fz));
          }
        }
      }
    );

    // Pectoral fins touching y = 0
    part(
      `fin_F${side}`,
      'body',
      [s * 14, 16, 18],
      [s < 0 ? -56 : 11, 0, -10],
      [s < 0 ? -11 : 56, 22, 24],
      ({ point }) => {
        for (let i = 0; i <= 40; i += 1) {
          const t = i / 40;
          const px = s * (13 + i);
          const leadZ = Math.round(21 - 28 * t);
          const chord = Math.max(3, Math.round(16 * (1 - 0.72 * t)));
          const py = Math.max(0, Math.round(16 * (1 - t)));
          for (let dz = 0; dz < chord; dz += 1) {
            point(px, py, leadZ - dz, vortexFin(px, py, leadZ - dz));
            if (py + 1 <= 20) point(px, py + 1, leadZ - dz, vortexFin(px, py + 1, leadZ - dz));
          }
        }
      }
    );

    // Pelvic stabilizer fins touching y = 0
    part(
      `fin_B${side}`,
      'segment_0',
      [s * 11, 12, -30],
      [s < 0 ? -36 : 8, 0, -48],
      [s < 0 ? -8 : 36, 17, -24],
      ({ point }) => {
        for (let i = 0; i <= 24; i += 1) {
          const t = i / 24;
          const px = s * (10 + i);
          const leadZ = Math.round(-27 - 18 * t);
          const chord = Math.max(2, Math.round(10 * (1 - 0.65 * t)));
          const py = Math.max(0, Math.round(12 * (1 - t)));
          for (let dz = 0; dz < chord; dz += 1) {
            point(px, py, leadZ - dz, vortexFin(px, py, leadZ - dz));
            point(px, py + 1, leadZ - dz, vortexFin(px, py + 1, leadZ - dz));
          }
        }
      }
    );

    // Bifurcated vortex wave-tail flukes on dedicated non-axial fluke bones
    part(
      `fluke_${side}`,
      'tail_2',
      [s * 2, 15, -113],
      [s < 0 ? -28 : 0, 4, -144],
      [s < 0 ? 0 : 28, 38, -110],
      ({ point }) => {
        for (let i = 0; i <= 25; i += 1) {
          const t = i / 25;
          const px = s * (1 + i);
          const leadZ = Math.round(-113 - 28 * t);
          const chord = Math.max(3, Math.round(14 * (1 - 0.65 * t)));
          const py = Math.round(15 + (s < 0 ? 18 : -9) * t);
          for (let dz = 0; dz < chord; dz += 1) {
            point(px, py, leadZ - dz, vortexFin(px, py, leadZ - dz));
            point(px, py + 1, leadZ - dz, vortexFin(px, py + 1, leadZ - dz));
          }
        }
      }
    );
  }

  return r.complete();
}

// 24. Ironbeak Hammershark (`serpentine_aquatic`, continuous AnatomyLoft unimodal profile, 16 mesh bones, vs = 0.024m)
const HAMMERSHARK_SECTIONS = axialProfile([
  [-96, 30, 3.0, 3.2],
  [-74, 30, 6.2, 6.2],
  [-46, 30, 11.4, 11.2],
  [-16, 31, 17.5, 16.8],
  [12, 32, 21.0, 19.6],
  [38, 32, 18.2, 16.2],
  [56, 32, 14.5, 11.6],
  [70, 32, 9.6, 7.2],
  [78, 32, 4.2, 3.4],
]);

function buildIronbeakHammersharkV3(id, ctx) {
  const vs = 0.024;
  const r = createV3ApexRig(id, vs, 'serpentine_aquatic', ctx, {
    motionProfile: APEX_W02_PART1_DESCRIPTORS.c7_apex_ironbeak_hammershark.motionProfile,
    availableActions: APEX_W02_PART1_DESCRIPTORS.c7_apex_ironbeak_hammershark.availableActions,
    solve(n, _t, clip, _params, { beat, attack, stride }) {
      if (n.name === 'head') {
        n.rotation.y = (clip === 'swim' ? 0.28 : 0.14 + 0.16 * stride) * Math.sin(beat);
        n.rotation.x = -0.24 * attack;
      } else if (n.name === 'jaw') {
        n.rotation.x = 0.08 + 0.68 * attack;
      }
    },
  });
  const part = sculptor(r);

  const dorsalSlate = qPaint('scale', 0x1e293b, 3);
  const flankSteel = qPaint('scale', 0x475569, 3);
  const sharkBelly = qPaint('scale', 0xe2e8f0, 3);
  const ironHammer = dualTonePaint('metal', 0x262c36, 'ashlar', 0x4b5563, 4, 2);

  function sharkSkin(x, y, z, v) {
    if (z >= 24 && z <= 38 && Math.abs(x) >= 16 && y >= 26 && y <= 36 && z % 4 === 0) {
      return 0x0f172a;
    }
    if (v < -0.38) return sharkBelly(x, y, z);
    if (v > 0.42) return dorsalSlate(x, y, z);
    return flankSteel(x, y, z);
  }

  const axialChain = [
    ['body', 'root', -14, 44, 10],
    ['tail_0', 'body', -44, -11, -12],
    ['tail_1', 'tail_0', -72, -41, -42],
    ['tail_2', 'tail_1', -96, -69, -70],
  ];

  for (const [name, parent, from, to, pivot] of axialChain) {
    const [pCy] = HAMMERSHARK_SECTIONS(pivot);
    part(
      name,
      parent,
      [0, Math.round(pCy), pivot],
      [-23, 10, from - 2],
      [23, 54, to + 2],
      ({ loft }) => {
        loft(HAMMERSHARK_SECTIONS, from, to, sharkSkin);
      }
    );
  }

  part('head', 'body', [0, 32, 43], [-20, 26, 41], [20, 49, 80], ({ loft }) => {
    loft(HAMMERSHARK_SECTIONS, 42, 78, (x, y, z, v) => (y < 29 ? null : sharkSkin(x, y, z, v)));
  });

  part('jaw', 'head', [0, 27, 45], [-16, 17, 41], [16, 31, 74], ({ loft, point }) => {
    loft(HAMMERSHARK_SECTIONS, 42, 72, (x, y, z, v) => (y >= 29 ? null : sharkSkin(x, y, z, v)));
    for (let tx = -8; tx <= 8; tx += 4) {
      point(tx, 28, 64, 0xf8fafc);
      point(tx, 29, 64, 0xf8fafc);
    }
  });

  // Towering sickle dorsal fin & secondary adipose keel on dedicated non-axial bones
  part('dorsal', 'body', [0, 49, 10], [-4, 46, -16], [4, 86, 24], ({ point, rod }) => {
    rod(
      [
        [0, 48, 22, 2.6],
        [0, 84, -8, 1.1],
      ],
      0xcbd5e1
    );
    for (let i = 0; i <= 36; i += 1) {
      const t = i / 36;
      const topY = Math.round(48 + 36 * t);
      const topZ = Math.round(22 - 30 * t);
      const baseZ = Math.round(22 - 36 * t);
      const steps = Math.max(2, Math.abs(topY - 47) + Math.abs(topZ - baseZ));
      for (let k = 0; k <= steps; k += 1) {
        const w = k / steps;
        const py = Math.round(47 + (topY - 47) * w);
        const pz = Math.round(baseZ + (topZ - baseZ) * w);
        point(0, py, pz, ironHammer(0, py, pz));
        point(1, py, pz, ironHammer(1, py, pz));
      }
    }
  });

  part('adipose', 'tail_0', [0, 41, -34], [-3, 38, -48], [3, 53, -28], ({ rod }) => {
    rod(
      [
        [0, 40, -30, 2.2],
        [0, 51, -44, 1.1],
      ],
      0x475569
    );
  });

  // Towering asymmetric heterocercal crescent caudal fin on dedicated non-axial fluke bones
  part('fluke_upper', 'tail_2', [0, 31, -92], [-4, 29, -124], [4, 83, -88], ({ point, rod }) => {
    rod(
      [
        [0, 31, -90, 2.4],
        [0, 81, -121, 1.0],
      ],
      0xcbd5e1
    );
    for (let i = 0; i <= 48; i += 1) {
      const t = i / 48;
      const py = Math.round(31 + 50 * t);
      const leadZ = Math.round(-90 - 31 * t);
      const chord = Math.max(2, Math.round(13 * (1 - 0.7 * t)));
      for (let dz = 0; dz < chord; dz += 1) {
        point(0, py, leadZ - dz, ironHammer(0, py, leadZ - dz));
        point(1, py, leadZ - dz, ironHammer(1, py, leadZ - dz));
      }
    }
  });

  part('fluke_lower', 'tail_2', [0, 29, -92], [-4, 2, -114], [4, 32, -88], ({ point }) => {
    for (let i = 0; i <= 26; i += 1) {
      const t = i / 26;
      const py = Math.round(30 - 26 * t);
      const leadZ = Math.round(-90 - 20 * t);
      const chord = Math.max(2, Math.round(11 * (1 - 0.65 * t)));
      for (let dz = 0; dz < chord; dz += 1) {
        point(0, py, leadZ - dz, ironHammer(0, py, leadZ - dz));
        point(1, py, leadZ - dz, ironHammer(1, py, leadZ - dz));
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    // Colossal 138-cell-wide T-shaped black-iron cephalofoil hammer-rostrum wings + lateral cyan eyes
    part(
      `rostrum_${side}`,
      'head',
      [s * 11, 34, 60],
      [s < 0 ? -70 : 8, 28, 52],
      [s < 0 ? -8 : 70, 41, 75],
      ({ point, rod }) => {
        rod(
          [
            [s * 9, 34, 61, 5.2],
            [s * 36, 34, 67, 4.6],
            [s * 66, 34, 63, 3.6],
          ],
          0x262c36
        );
        rod(
          [
            [s * 10, 34, 68, 2.2],
            [s * 63, 34, 68, 1.5],
          ],
          0xcbd5e1
        );
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            point(s * 68, 34 + dy, 63 + dz, 0x38bdf8);
          }
        }
      }
    );

    // Swept pectoral iron-edged fins touching y = 0
    part(
      `fin_${side}`,
      'body',
      [s * 16, 21, 18],
      [s < 0 ? -68 : 13, 0, -12],
      [s < 0 ? -13 : 68, 25, 26],
      ({ point }) => {
        for (let i = 0; i <= 51; i += 1) {
          const t = i / 51;
          const px = s * (15 + i);
          const leadZ = Math.round(23 - 31 * t);
          const chord = Math.max(3, Math.round(18 * (1 - 0.72 * t)));
          const py = Math.max(0, Math.round(21 * (1 - t)));
          for (let dz = 0; dz < chord; dz += 1) {
            const col = dz < 2 ? 0xcbd5e1 : ironHammer(px, py, leadZ - dz);
            point(px, py, leadZ - dz, col);
            if (py + 1 <= 24) point(px, py + 1, leadZ - dz, col);
          }
        }
      }
    );

    // Pelvic stabilizer fins
    part(
      `pelvic_${side}`,
      'tail_0',
      [s * 10, 21, -20],
      [s < 0 ? -36 : 7, 4, -38],
      [s < 0 ? -7 : 36, 25, -15],
      ({ point }) => {
        for (let i = 0; i <= 24; i += 1) {
          const t = i / 24;
          const px = s * (9 + i);
          const leadZ = Math.round(-18 - 17 * t);
          const chord = Math.max(2, Math.round(10 * (1 - 0.65 * t)));
          const py = Math.round(21 - 15 * t);
          for (let dz = 0; dz < chord; dz += 1) {
            point(px, py, leadZ - dz, ironHammer(px, py, leadZ - dz));
            point(px, py + 1, leadZ - dz, ironHammer(px, py + 1, leadZ - dz));
          }
        }
      }
    );
  }

  return r.complete();
}

export const APEX_MONSTER_V3_BUILDERS = Object.freeze({
  c7_apex_frostwing_icedrake: { vs: 0.035, build: buildFrostwingIcedrakeV3 },
  c7_apex_icecrown_mammoth: { vs: 0.035, build: buildIcecrownMammothV3 },
  c7_apex_avalanche_sabertooth: { vs: 0.022, build: buildAvalancheSabertoothV3 },
  c7_apex_sandstorm_hornwhale: { vs: 0.034, build: buildSandstormHornwhaleV3 },
  c7_apex_goldplate_scorpking: { vs: 0.030, build: buildGoldplateScorpkingV3 },
  c7_apex_redsand_frilldrake: { vs: 0.024, build: buildRedsandFrilldrakeV3 },
  c7_apex_riptide_seawyrm: { vs: 0.032, build: buildRiptideSeawyrmV3 },
  c7_apex_ironbeak_hammershark: { vs: 0.024, build: buildIronbeakHammersharkV3 },
});
