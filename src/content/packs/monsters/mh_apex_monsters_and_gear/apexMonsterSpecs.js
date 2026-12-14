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

import { CH_BASE, CH_GLOW, CH_HARD, anatomicalColorFn } from './apexVoxelMesher.js';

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
    apexFamilySlug: 'icecrown_mammoth',
    habitatZone: 'tundra_permafrost',
    threatTier: 'S',
    name: '冰冠猛犸兽',
    nameEn: 'Icecrown Tundra Mammoth',
    lore: '巡行极北永冻冰原的巨型长毛猛犸，踏步扬起雪幕前兆，头顶凝结冰晶王冠，钝器重击上颌可折断冻长牙。',
    category: 'creature',
    rigCategory: 'colossus',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.072,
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
