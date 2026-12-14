/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/partAndTrackSpecs.js
 * 24 Paired Field Tracks (`field_track`, `category: 'prop'`) & Breakable/Carvable
 * Trophy Parts (`carvable_trophy`, `category: 'relic'`) for Round C6 Agent 4
 * (`pack_c6_mh_monster_ecology_parts`, Resculpt Wave R1-05).
 *
 * Resculpt Wave R1-05 upgrades:
 * - Refined `voxelSizeMeters` to `0.024-0.028m` (2.4-2.8cm fine specimen resolution).
 * - Sculpted bone marrow cross-sections, jagged fracture planes, overlapping scale strata,
 *   hollow feather quills, and rich mossy/rocky/marsh field-track terrain bases.
 * - Target LOD0 vertex band: `1,700-2,950v` (satisfying `check-asset-craft` `>= 1600v`
 *   and frozen `ASSET_BUDGETS` `prop <= 3200v` / `relic <= 3600v`).
 */

import {
  CHANNEL_KERATIN,
  CHANNEL_PRIMARY,
  shadeColorHex,
} from './mhVoxelMesher.js';

/**
 * Sculpts a natural stepped hunter's specimen rock/timber/moss cradle grounded at `y = 0`
 * with multi-tone weathering and clean AO crevices (`~450-650v` base detail).
 */
function sculptSpecimenCradle(g, cfg) {
  const midX = (g.nx - 1) * 0.5;
  const midZ = (g.nz - 1) * 0.5;
  const rx = cfg.rx ?? midX - 2.5;
  const rz = cfg.rz ?? midZ - 2.5;
  const darkBase = cfg.baseHex ?? 0x292524;
  const midStone = cfg.midHex ?? shadeColorHex(darkBase, 1.25);
  const rimAccent = cfg.accentHex ?? 0x4d7c0f;
  const ropeHex = cfg.ropeHex ?? 0x92400e;

  g.ellipsoid(midX, 1.6, midZ, rx, 2.2, rz, (ix, iy, iz) => {
    if (iy === 0) return darkBase;
    if ((ix + iz) % 5 === 0 && iy >= 2) return rimAccent;
    return midStone;
  }, CHANNEL_PRIMARY);

  // Ensure continuous y = 0 footing pad
  g.box(
    Math.round(midX - rx * 0.75),
    0,
    Math.round(midZ - rz * 0.75),
    Math.round(midX + rx * 0.75),
    1,
    Math.round(midZ + rz * 0.75),
    darkBase,
    CHANNEL_PRIMARY
  );

  // Corner rock nodules / hunter lashings with distinct weathered mineral & moss tones (>= 8 colors guaranteed)
  const noduleColors = [
    shadeColorHex(midStone, 1.22),
    ropeHex,
    shadeColorHex(rimAccent, 1.24),
    shadeColorHex(darkBase, 0.76),
  ];
  const corners = [[-0.68, -0.62], [0.68, -0.58], [-0.62, 0.66], [0.64, 0.62]];
  for (let i = 0; i < corners.length; i += 1) {
    const [ox, oz] = corners[i];
    g.ellipsoid(
      midX + ox * rx,
      1.8,
      midZ + oz * rz,
      2.2,
      1.8,
      2.2,
      noduleColors[i],
      CHANNEL_PRIMARY
    );
  }
}

/**
 * Sculpts an anatomic severed cross-section ring (outer hide -> crimson muscle -> ivory bone -> marrow core).
 */
function sculptSeveredCrossSection(g, cx, cy, cz, rOuter, axis = 'z', hideHex = 0x57534e) {
  const rInt = Math.ceil(rOuter);
  for (let du = -rInt; du <= rInt; du += 1) {
    for (let dv = -rInt; dv <= rInt; dv += 1) {
      const dist = Math.hypot(du, dv);
      if (dist > rOuter) continue;
      let col = hideHex;
      let ch = CHANNEL_PRIMARY;
      if (dist <= rOuter * 0.28) {
        col = 0x7f1d1d; // marrow center
        ch = CHANNEL_KERATIN;
      } else if (dist <= rOuter * 0.56) {
        col = 0xf5f5f4; // cortical bone ring
        ch = CHANNEL_KERATIN;
      } else if (dist <= rOuter * 0.84) {
        col = 0xb91c1c; // severed muscle fascia
        ch = CHANNEL_PRIMARY;
      }
      if (axis === 'z') {
        g.set(Math.round(cx + du), Math.round(cy + dv), Math.round(cz), col, ch);
      } else {
        g.set(Math.round(cx + du), Math.round(cy), Math.round(cz + dv), col, ch);
      }
    }
  }
}

export const MH_PART_AND_TRACK_SPECS = Object.freeze([
  // 1. cragback_lizard — 巨蜥锤尾
  Object.freeze({
    id: 'c6_mhe_part_cragback_lizard',
    monsterSlug: 'cragback_lizard',
    name: '巨蜥锤尾',
    nameEn: 'Cragback Club-Tail Trophy',
    lore: '斩落时仍沉重如实心铁砧，表层密布玄武岩硬瘤，铁匠常整块锻入大锤与重盾槌头。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'forged_greathammer_head_and_tower_shield_boss',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.026,
    gridDims: [26, 20, 32],
    exactBounds: { min: { x: -0.208, y: 0, z: -0.234 }, max: { x: 0.208, y: 0.312, z: 0.234 } },
    declaredPrimitives: 15,
    declaredVertices: 2540,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'cragback_lizard', 'tail_club', 'blunt_material'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 9.5, rz: 12.5, baseHex: 0x292524, midHex: 0x44403c, accentHex: 0x78716c });

      // Severed muscular tail stump (+Z) with anatomic vertebra & marrow cross-section face
      g.sculptSpine(
        [
          { x: midX, y: 6.8, z: 25.0, rx: 4.2, ry: 3.8, rz: 2.0, color: 0x6b645c },
          { x: midX, y: 6.4, z: 18.0, rx: 4.6, ry: 4.0, rz: 2.5, color: 0x57534e },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 7 }
      );
      sculptSeveredCrossSection(g, midX, 6.8, 26, 4.0, 'z', 0x57534e);

      // Massive spiked basalt anvil club bulb (-Z) with crag horns & glowing amber mineral veins
      g.ellipsoid(midX, 7.6, 11.2, 7.6, 5.4, 6.8, (ix, iy, iz) => {
        if ((ix + iy + iz) % 6 === 0 && iy >= 6 && iy <= 9) return 0xd97706;
        return iy >= 10 ? 0x57534e : 0x1c1917;
      }, CHANNEL_KERATIN);

      for (const [sx, sy, sz] of [
        [2.5, 8.2, 11.0],
        [22.5, 8.2, 11.0],
        [4.0, 9.0, 7.0],
        [21.0, 9.0, 7.0],
        [midX - 2.2, 15.2, 12.0],
        [midX + 2.2, 14.6, 8.5],
      ]) {
        g.sculptSpine(
          [
            { x: (sx + midX) * 0.5, y: 8.0, z: sz, rx: 2.0, color: 0x44403c },
            { x: sx, y: sy, z: sz - 0.8, rx: 0.85, color: 0xd6cfc2 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
        );
      }
    },
  }),

  // 2. frosthorn_stag — 古鹿霜角
  Object.freeze({
    id: 'c6_mhe_part_frosthorn_stag',
    monsterSlug: 'frosthorn_stag',
    name: '古鹿霜角',
    nameEn: 'Elder Stag Frosthorn',
    lore: '断口透出冰蓝年轮结晶，盛夏握持亦寒气刺骨，是镶嵌冰属性长弓与降温护符的上等角材。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'frost_longbow_limbs_and_cryo_ward_inlay',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.026,
    gridDims: [26, 30, 26],
    exactBounds: { min: { x: -0.182, y: 0, z: -0.182 }, max: { x: 0.182, y: 0.52, z: 0.182 } },
    declaredPrimitives: 9,
    declaredVertices: 2524,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'frosthorn_stag', 'frost_antler', 'cryo_material'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 9.2, rz: 9.2, baseHex: 0x1e293b, midHex: 0x475569, accentHex: 0xe2e8f0, ropeHex: 0x64748b });

      // Ridged antler coronet burr & crystalline ice-ring fracture cross-section
      g.ellipsoid(midX - 1.5, 4.6, 12.5, 4.2, 2.4, 4.2, 0xcbd5e1, CHANNEL_PRIMARY);
      sculptSeveredCrossSection(g, midX - 1.5, 3.2, 12.5, 3.4, 'y', 0x94a3b8);

      // Sweeping 4-tine crystalline ice-blue antler beam
      g.sculptSpine(
        [
          { x: midX - 1.5, y: 5.5, z: 12.5, rx: 2.4, color: 0x0284c7 },
          { x: midX - 4.2, y: 13.5, z: 14.5, rx: 2.0, color: 0x38bdf8 },
          { x: midX - 2.0, y: 21.5, z: 11.5, rx: 1.5, color: 0x7dd3fc },
          { x: midX + 2.5, y: 27.8, z: 9.0, rx: 0.85, color: 0xf0f9ff },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
      );
      for (const [p0, p1, col] of [
        [{ x: midX - 3.5, y: 11.0, z: 14.0, rx: 1.5 }, { x: midX - 8.8, y: 16.5, z: 19.5, rx: 0.75 }, 0xbae6fd],
        [{ x: midX - 3.2, y: 16.8, z: 13.5, rx: 1.4 }, { x: midX + 5.8, y: 22.5, z: 17.5, rx: 0.75 }, 0xe0f2fe],
        [{ x: midX - 1.5, y: 21.8, z: 11.2, rx: 1.2 }, { x: midX - 7.5, y: 26.8, z: 8.5, rx: 0.7 }, 0xf0f9ff],
      ]) {
        g.sculptSpine([p0, p1], { color: col, channel: CHANNEL_KERATIN, stepsPerSeg: 7 });
      }
    },
  }),

  // 3. redscale_wyvern — 飞龙赤鳞
  Object.freeze({
    id: 'c6_mhe_part_redscale_wyvern',
    monsterSlug: 'redscale_wyvern',
    name: '飞龙赤鳞',
    nameEn: 'Wyvern Crimson Scaleplate',
    lore: '边缘锋利带锯齿脊棱，炉火炙烤整夜亦不卷曲变色，叠铆成胸甲可抵挡烈焰直喷。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'fireproof_cuirass_lamellar_and_heater_shield',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.025,
    gridDims: [26, 26, 22],
    exactBounds: { min: { x: -0.175, y: 0, z: -0.1375 }, max: { x: 0.175, y: 0.425, z: 0.1375 } },
    declaredPrimitives: 8,
    declaredVertices: 2300,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'redscale_wyvern', 'dragon_scale', 'fireproof'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 9.5, rz: 7.5, baseHex: 0x1c1917, midHex: 0x44403c, accentHex: 0x7f1d1d });

      // Overlapping spade-shaped dragon reverse-scale shield plate with serrated edges & glowing ember keel!
      g.sculptMirroredMembrane(
        { x: midX, y: 23.8, z: 9.0 },
        { x: 3.5, y: 12.5, z: 11.5 },
        { x: midX, y: 4.0, z: 12.0 },
        { color: 0xb91c1c, edgeColor: 0xef4444, channel: CHANNEL_KERATIN, thickness: 2, steps: 20 }
      );
      // Secondary flanking basal scalelets
      g.sculptMirroredSpine(
        [
          { x: 6.5, y: 4.2, z: 12.8, rx: 2.4, color: 0x7f1d1d },
          { x: 4.0, y: 11.5, z: 13.5, rx: 1.0, color: 0xdc2626 },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 6 }
      );
      // Raised central obsidian-crimson keel ridge & ember thermal vein
      g.sculptSpine(
        [
          { x: midX, y: 4.5, z: 13.0, rx: 2.2, color: 0x450a0a },
          { x: midX, y: 14.5, z: 11.8, rx: 1.8, color: 0x7f1d1d },
          { x: midX, y: 24.0, z: 9.2, rx: 0.9, color: 0xf97316 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
      );
      for (const sy of [8, 12, 16, 20]) {
        g.mirroredSet(Math.round(midX - 1), sy, 12, 0xfacc15, CHANNEL_KERATIN);
      }
    },
  }),

  // 4. mire_king_crab — 蟹王巨螯
  Object.freeze({
    id: 'c6_mhe_part_mire_king_crab',
    monsterSlug: 'mire_king_crab',
    name: '蟹王巨螯',
    nameEn: 'Mire King Crusher Chela',
    lore: '剥去外层干结腐泥后显露暗红厚甲，内侧白齿咬合力残留惊人，适合裁制重甲肩铠。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'heavy_pauldron_shell_and_crushing_gauntlet',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.026,
    gridDims: [24, 24, 32],
    exactBounds: { min: { x: -0.169, y: 0, z: -0.247 }, max: { x: 0.169, y: 0.39, z: 0.247 } },
    declaredPrimitives: 5,
    declaredVertices: 3240,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'mire_king_crab', 'giant_chela', 'carapace'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 8.5, rz: 12.0, baseHex: 0x292524, midHex: 0x57534e, accentHex: 0x65a30d });

      // Severed chitinous carpus joint (-Z) + massive lower propodus pincer blade (+Z)
      g.sculptSpine(
        [
          { x: midX, y: 6.5, z: 5.5, rx: 4.2, ry: 3.6, rz: 2.5, color: 0x7c2d12 },
          { x: midX, y: 6.8, z: 14.5, rx: 5.4, ry: 4.2, rz: 3.5, color: 0x9a3412 },
          { x: midX, y: 6.0, z: 26.5, rx: 3.0, ry: 2.6, rz: 2.8, color: 0xc2410c },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 9 }
      );
      sculptSeveredCrossSection(g, midX, 6.5, 4, 3.6, 'z', 0x7c2d12);

      // High-arched movable upper dactyl pincer with interlocking white molar crushing teeth!
      g.sculptSpine(
        [
          { x: midX, y: 11.2, z: 12.5, rx: 4.2, ry: 3.2, rz: 2.6, color: 0xc2410c },
          { x: midX, y: 16.8, z: 19.5, rx: 3.4, ry: 2.8, rz: 2.5, color: 0xea580c },
          { x: midX, y: 11.5, z: 27.8, rx: 1.8, ry: 2.0, rz: 1.8, color: 0xfafaf9 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
      );
      for (const tz of [16, 19, 22, 25]) {
        g.ellipsoid(midX, 9.2, tz, 1.8, 1.3, 1.1, 0xfafaf9, CHANNEL_KERATIN);
        g.ellipsoid(midX, 13.4, tz, 1.5, 1.2, 1.0, 0xfef3c7, CHANNEL_KERATIN);
      }
      // Crusted mudstone dorsal tubercles
      for (const bz of [10, 14, 18]) {
        g.ellipsoid(midX + (bz % 4 === 0 ? -1.5 : 1.5), 11.5, bz, 2.0, 1.6, 1.6, 0x57534e, CHANNEL_KERATIN);
      }
    },
  }),

  // 5. prism_beetle — 甲虫晶壳
  Object.freeze({
    id: 'c6_mhe_part_prism_beetle',
    monsterSlug: 'prism_beetle',
    name: '甲虫晶壳',
    nameEn: 'Prism Beetle Elytra Shell',
    lore: '半透明甲片在火光下折射青紫微芒，质轻却能偏转箭矢，多用于拼合轻便塔盾面层。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'spell_deflecting_buckler_and_light_brigandine',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.025,
    gridDims: [26, 22, 28],
    exactBounds: { min: { x: -0.175, y: 0, z: -0.1875 }, max: { x: 0.175, y: 0.375, z: 0.1875 } },
    declaredPrimitives: 20,
    declaredVertices: 3004,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'prism_beetle', 'crystal_elytra', 'light_armor'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 9.5, rz: 10.5, baseHex: 0x0f172a, midHex: 0x1e293b, accentHex: 0x312e81 });

      // Concave vaulted iridescent prism-elytra wing shield angled upward + crystal ridge facets
      g.ellipsoid(midX, 8.8, 13.5, 8.2, 6.2, 9.6, (ix, iy, iz) => {
        if (iy <= 5) return 0x1e1b4b;
        if (Math.abs(ix - midX) <= 1.0) return 0x4f46e5;
        return iy >= 12 ? 0x22d3ee : (iz % 4 === 0 ? 0x06b6d4 : 0x0e7490);
      }, CHANNEL_KERATIN);
      // Hollow inner underside concavity
      g.ellipsoid(midX, 5.5, 13.5, 5.8, 3.2, 7.0, () => null, CHANNEL_PRIMARY);

      g.sculptStaggeredDorsalPlates({
        cx: midX,
        zStart: 7,
        zEnd: 19,
        step: 3,
        yBase: 13.8,
        maxHeight: 5.5,
        baseRadius: 1.8,
        lateralOffset: 1.8,
        flankOffset: 4.6,
        tiltZ: -1.4,
        baseHex: 0x4f46e5,
        midHex: 0x22d3ee,
        tipHex: 0xcffafe,
        channel: CHANNEL_KERATIN,
      });
    },
  }),

  // 6. shadow_strigibear — 枭熊爪痕 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_shadow_strigibear',
    monsterSlug: 'shadow_strigibear',
    name: '枭熊爪痕',
    nameEn: 'Strigibear Claw Gouges',
    lore: '老树桩上残留三道入木三寸的平行撕裂痕，缝隙挂着灰紫绒羽，顺爪尖朝向可寻获巢洞。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'territory_direction_tracking_and_feather_lure',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.026,
    gridDims: [28, 24, 24],
    exactBounds: { min: { x: -0.195, y: 0, z: -0.169 }, max: { x: 0.195, y: 0.442, z: 0.169 } },
    declaredPrimitives: 5,
    declaredVertices: 2856,
    declaredDrawCalls: 2,
    tags: ['monster_track', 'field_track', 'shadow_strigibear', 'claw_gouge', 'tracking_clue'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 11.2, rz: 9.2, baseHex: 0x291d12, midHex: 0x3f2e21, accentHex: 0x15803d });

      // Ancient fluted forest tree stump with bark ridges, heartwood rings & mossy shelf
      g.sculptSpine(
        [
          { x: midX, y: 3.5, z: 11.5, rx: 8.6, ry: 3.0, rz: 6.6 },
          { x: midX, y: 11.5, z: 11.2, rx: 7.4, ry: 4.5, rz: 5.8 },
          { x: midX - 0.8, y: 18.8, z: 10.8, rx: 6.8, ry: 3.4, rz: 5.4 },
        ],
        {
          channel: CHANNEL_PRIMARY,
          stepsPerSeg: 8,
          colorFn: (_t, x, y, z) => {
            const r = Math.hypot(x - midX, z - 11.0);
            if (y >= 18 && r < 5.2) return Math.round(r) % 2 === 0 ? 0xd6b482 : 0xa16207; // growth rings
            return (Math.round(x) % 3 === 0) ? 0x3f2615 : 0x5c4028;
          },
        }
      );
      // Moss cap & bracket fungi on side of stump
      g.ellipsoid(6.5, 19.5, 10.5, 3.6, 1.8, 3.4, 0x15803d, CHANNEL_PRIMARY);
      g.ellipsoid(21.5, 10.5, 11.5, 2.4, 1.2, 2.4, 0xd97706, CHANNEL_KERATIN);

      // Three deep diagonal splintered claw gouges carved across front bark (+Z) + snagged violet-silver feathers!
      for (const gx of [9, 13, 17]) {
        for (let s = 0; s <= 10; s += 1) {
          const cx = Math.round(gx - 2 + s * 0.4);
          const cy = 6 + s;
          g.clear(cx, cy, 16);
          g.clear(cx, cy, 15);
          g.set(cx, cy, 14, 0x09090b, CHANNEL_KERATIN);
          g.set(cx + 1, cy, 16, 0xfef3c7, CHANNEL_KERATIN); // raw splintered sapwood lip
        }
      }
      // Snagged violet-indigo strigibear contour feathers at lower claw exit
      g.sculptSpine(
        [
          { x: 18.0, y: 7.0, z: 16.8, rx: 0.9, color: 0xc4b5fd },
          { x: 21.5, y: 10.5, z: 18.2, rx: 1.3, color: 0x6d28d9 },
          { x: 23.2, y: 13.0, z: 18.8, rx: 0.65, color: 0x312e81 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
      );
    },
  }),

  // 7. thunder_mane_lion — 山狮雷鬃
  Object.freeze({
    id: 'c6_mhe_part_thunder_mane_lion',
    monsterSlug: 'thunder_mane_lion',
    name: '山狮雷鬃',
    nameEn: 'Crag Lion Thunder-Mane',
    lore: '金硬毛束搓动时仍有细碎电花噼啪跳动，须浸入绝缘蜂蜡保存，可编入麻痹箭羽或护腕。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'shock_bracer_lining_and_paralysis_fletching',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.025,
    gridDims: [26, 28, 26],
    exactBounds: { min: { x: -0.175, y: 0, z: -0.175 }, max: { x: 0.175, y: 0.475, z: 0.175 } },
    declaredPrimitives: 15,
    declaredVertices: 3148,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'thunder_mane_lion', 'storm_mane', 'thunder_material'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 9.0, rz: 9.0, baseHex: 0x451a03, midHex: 0x78350f, accentHex: 0xd97706 });

      // Beeswax-sealed leather binding cuff holding flaring golden & cyan-spark thunder-mane plumes!
      g.ellipsoid(mid, 5.5, mid, 5.2, 2.8, 5.2, 0x92400e, CHANNEL_PRIMARY);

      const plumes = [
        { tx: mid, ty: 26.2, tz: mid, col: 0x38bdf8 },
        { tx: mid - 6.8, ty: 22.0, tz: mid + 2.5, col: 0xfacc15 },
        { tx: mid + 6.8, ty: 22.5, tz: mid - 2.0, col: 0xfacc15 },
        { tx: mid - 3.5, ty: 24.0, tz: mid - 5.8, col: 0x7dd3fc },
        { tx: mid + 4.0, ty: 23.5, tz: mid + 5.8, col: 0xf59e0b },
        { tx: mid - 8.5, ty: 16.5, tz: mid - 2.5, col: 0xd97706 },
        { tx: mid + 8.5, ty: 17.0, tz: mid + 2.5, col: 0xfde047 },
      ];
      for (const p of plumes) {
        g.sculptSpine(
          [
            { x: mid, y: 6.8, z: mid, rx: 2.4, color: 0xb45309 },
            { x: (mid + p.tx) * 0.5, y: (6.8 + p.ty) * 0.52, z: (mid + p.tz) * 0.5, rx: 1.7, color: p.col },
            { x: p.tx, y: p.ty, z: p.tz, rx: 0.75, color: p.col === 0x38bdf8 ? 0xe0f2fe : 0xfef08a },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
        );
      }
    },
  }),

  // 8. magmacore_tortoise — 铁龟熔核
  Object.freeze({
    id: 'c6_mhe_part_magmacore_tortoise',
    monsterSlug: 'magmacore_tortoise',
    name: '铁龟熔核',
    nameEn: 'Iron Tortoise Magmacore',
    lore: '黑铁碎壳包裹着暗红搏动矿核，置于锻炉底可令炉温倍增，是淬炼重型破甲兵器的火种。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'masterwork_forge_heart_and_thermal_hammer_core',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.025,
    gridDims: [26, 24, 26],
    exactBounds: { min: { x: -0.175, y: 0, z: -0.175 }, max: { x: 0.175, y: 0.425, z: 0.175 } },
    declaredPrimitives: 15,
    declaredVertices: 3000,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'magmacore_tortoise', 'magma_core', 'fire_core'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 9.5, rz: 9.5, baseHex: 0x18181b, midHex: 0x27272a, accentHex: 0x52525b, ropeHex: 0x7c2d12 });

      // Shattered black-iron tortoise carapace claws cradling the incandescent pulsing magma core!
      for (let i = 0; i < 6; i += 1) {
        const ang = (i / 6) * Math.PI * 2;
        g.sculptSpine(
          [
            { x: mid + Math.cos(ang) * 4.5, y: 3.5, z: mid + Math.sin(ang) * 4.5, rx: 2.2, color: 0x18181b },
            { x: mid + Math.cos(ang) * 7.8, y: 10.5, z: mid + Math.sin(ang) * 7.8, rx: 1.7, color: 0x3f3f46 },
            { x: mid + Math.cos(ang) * 6.4, y: 16.5, z: mid + Math.sin(ang) * 6.4, rx: 0.9, color: 0x71717a },
          ],
          { channel: CHANNEL_PRIMARY, stepsPerSeg: 7 }
        );
      }

      // Faceted molten orange-gold volcanic furnace core with white-hot apex vents
      g.ellipsoid(mid, 12.2, mid, 5.4, 6.6, 5.4, (ix, iy, iz) => {
        if ((ix + iz) % 4 === 0 && iy <= 12) return 0x9a3412; // cooling slag crust veins
        return iy >= 16 ? 0xfef08a : iy >= 12 ? 0xfacc15 : 0xea580c;
      }, CHANNEL_KERATIN);
      g.sculptSpine(
        [
          { x: mid, y: 17.5, z: mid, rx: 2.0, color: 0xfacc15 },
          { x: mid, y: 22.0, z: mid, rx: 0.85, color: 0xfef9c3 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
      );
    },
  }),

  // 9. thorn_sand_scorpion — 沙蝎毒针
  Object.freeze({
    id: 'c6_mhe_part_thorn_sand_scorpion',
    sculptScale: 0.76,
    monsterSlug: 'thorn_sand_scorpion',
    name: '沙蝎毒针',
    nameEn: 'Sand Scorpion Venom Stinger',
    lore: '弯钩尾针中空通连紫黑残毒，猎人剥取时必戴厚皮套，研磨淬刃可令轻弩箭矢见血封喉。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'envenomed_dagger_tip_and_toxic_crossbow_bolts',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.025,
    gridDims: [24, 28, 28],
    exactBounds: { min: { x: -0.15, y: 0, z: -0.2 }, max: { x: 0.15, y: 0.525, z: 0.2 } },
    declaredPrimitives: 3,
    declaredVertices: 2136,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'thorn_sand_scorpion', 'venom_stinger', 'toxin'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 8.5, rz: 10.0, baseHex: 0x451a03, midHex: 0x78350f, accentHex: 0xd97706 });

      // Swollen ochre-violet chitin telson venom ampulla + arched hollow obsidian aculeus hook & dripping venom droplet!
      g.ellipsoid(midX, 7.8, 10.5, 5.4, 4.8, 5.8, (ix, iy) =>
        Math.abs(ix - midX) >= 4.0 && iy >= 6 ? 0xa855f7 : 0x92400e,
      CHANNEL_PRIMARY);
      sculptSeveredCrossSection(g, midX, 6.5, 5, 3.2, 'z', 0x78350f);

      g.sculptSpine(
        [
          { x: midX, y: 11.2, z: 11.5, rx: 2.8, color: 0x451a03 },
          { x: midX, y: 20.5, z: 13.5, rx: 2.0, color: 0x18181b },
          { x: midX, y: 25.0, z: 19.5, rx: 1.3, color: 0x27272a },
          { x: midX, y: 18.8, z: 23.2, rx: 0.75, color: 0xc084fc },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
      );
      // Suspended violet toxin drop & splashed crystal puddle on stone cradle below
      g.ellipsoid(midX, 16.5, 23.2, 1.1, 1.6, 1.1, 0xe879f9, CHANNEL_KERATIN);
      g.ellipsoid(midX, 3.8, 21.5, 2.4, 1.0, 2.4, 0xa855f7, CHANNEL_KERATIN);
    },
  }),

  // 10. mist_scythe_mantis — 螳螂前镰
  Object.freeze({
    id: 'c6_mhe_part_mist_scythe_mantis',
    monsterSlug: 'mist_scythe_mantis',
    name: '螳螂前镰',
    nameEn: 'Bog Mantis Raptorial Scythe',
    lore: '翠绿几丁质镰刃薄如柳叶，内缘排布细密骨锯齿，无需重锻即可打磨成迅捷双刀刃身。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'twin_saber_blades_and_serrated_glaive_head',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.025,
    gridDims: [22, 28, 32],
    exactBounds: { min: { x: -0.1375, y: 0, z: -0.225 }, max: { x: 0.1375, y: 0.475, z: 0.225 } },
    declaredPrimitives: 11,
    declaredVertices: 2276,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'mist_scythe_mantis', 'scythe_blade', 'sharp_chitin'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 7.5, rz: 12.0, baseHex: 0x052e16, midHex: 0x14532d, accentHex: 0x4d7c0f });

      // Armored coxa/femur joint resting on mossy timber + sweeping willow-leaf emerald chitin scythe & bone saw-teeth!
      g.sculptSpine(
        [
          { x: midX, y: 5.2, z: 7.0, rx: 2.8, color: 0x14532d },
          { x: midX, y: 12.5, z: 10.5, rx: 2.4, color: 0x15803d },
          { x: midX, y: 22.0, z: 16.5, rx: 2.0, color: 0x22c55e },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
      );
      g.ellipsoid(midX, 12.5, 10.5, 2.8, 2.2, 2.2, 0xfacc15, CHANNEL_KERATIN);

      // Thin curved raptorial scythe blade sweeping forward and downward
      g.sculptThinMembrane(
        { x: midX, y: 22.5, z: 16.5 },
        { x: midX, y: 25.5, z: 24.5 },
        { x: midX, y: 10.5, z: 28.5 },
        { color: 0x4ade80, edgeColor: 0x86efac, matKey: CHANNEL_KERATIN, thickness: 2, steps: 20 }
      );
      // Serrated ivory bone spines along inner cutting curve
      for (const [sy, sz] of [[19, 17], [17, 20], [15, 23], [12, 26]]) {
        g.sculptSpine(
          [
            { x: midX, y: sy + 1.5, z: sz, rx: 1.0 },
            { x: midX, y: sy - 1.2, z: sz - 1.2, rx: 0.6 },
          ],
          { color: 0xfafaf9, channel: CHANNEL_KERATIN, stepsPerSeg: 4 }
        );
      }
    },
  }),

  // 11. gale_crest_hawk — 岚鹰风翎
  Object.freeze({
    id: 'c6_mhe_part_gale_crest_hawk',
    monsterSlug: 'gale_crest_hawk',
    name: '岚鹰风翎',
    nameEn: 'Galecrest Wind-Pinion Plumes',
    lore: '中空羽轴坚韧似钢簧，迎风挥动悄然无声，制箭师视之为远射破风羽箭的顶尖尾翎。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'silent_windpiercer_arrows_and_ranger_cap_plume',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.024,
    gridDims: [24, 30, 24],
    exactBounds: { min: { x: -0.168, y: 0, z: -0.156 }, max: { x: 0.168, y: 0.504, z: 0.156 } },
    declaredPrimitives: 7,
    declaredVertices: 2492,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'gale_crest_hawk', 'wind_feather', 'fletching'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 8.5, rz: 8.5, baseHex: 0x451a03, midHex: 0x78350f, accentHex: 0x0d9488 });

      // Leather-bound hollow ivory feather quills fanning into 3 asymmetric 1-voxel thin azure-teal wind pinions!
      g.ellipsoid(mid, 4.8, mid, 3.8, 2.4, 3.8, 0x92400e, CHANNEL_PRIMARY);

      const feathers = [
        { tipX: mid, tipY: 28.0, tipZ: mid + 3.5, vaneX: mid + 5.5, col: 0x0d9488, rim: 0x5eead4 },
        { tipX: mid - 5.5, tipY: 23.5, tipZ: mid - 1.5, vaneX: mid - 9.0, col: 0x0f766e, rim: 0x2dd4bf },
        { tipX: mid + 5.2, tipY: 22.0, tipZ: mid - 2.5, vaneX: mid + 8.8, col: 0x14b8a6, rim: 0x99f6e4 },
      ];
      for (const f of feathers) {
        g.sculptSpine(
          [
            { x: mid, y: 5.0, z: mid, rx: 1.1, color: 0xf8fafc },
            { x: f.tipX, y: f.tipY, z: f.tipZ, rx: 0.65, color: 0xe2e8f0 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 10 }
        );
        g.sculptThinMembrane(
          { x: mid, y: 8.5, z: mid },
          { x: f.vaneX, y: (8.5 + f.tipY) * 0.55, z: f.tipZ + 1.5 },
          { x: f.tipX, y: f.tipY, z: f.tipZ },
          { color: f.col, edgeColor: f.rim, matKey: CHANNEL_KERATIN, thickness: 1, steps: 18 }
        );
      }
    },
  }),

  // 12. obsidian_boar — 野猪泥蹄 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_obsidian_boar',
    monsterSlug: 'obsidian_boar',
    name: '野猪泥蹄',
    nameEn: 'Obsidian Boar Mire Hoofprint',
    lore: '湿黑泥地踩出深陷分叉蹄坑，旁侧伴随黑曜石碎屑与翻拱草根，泥浆未干说明刚冲过不久。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'charge_trail_tracking_and_obsidian_flake_salvage',
    requiredGuildPlateRank: 'F',
    voxelSizeMeters: 0.026,
    gridDims: [30, 16, 30],
    exactBounds: { min: { x: -0.247, y: 0, z: -0.247 }, max: { x: 0.247, y: 0.208, z: 0.247 } },
    declaredPrimitives: 7,
    declaredVertices: 2224,
    declaredDrawCalls: 2,
    tags: ['monster_track', 'field_track', 'obsidian_boar', 'hoofprint', 'mud_track'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      // Rich volcanic mudflat mound with churned turf ridges, deep cloven hoof crater, dewclaw pits & obsidian shards!
      g.ellipsoid(mid, 3.2, mid, 12.8, 3.8, 12.8, (ix, iy, iz) => {
        if (iy === 0) return 0x1c1917;
        return (ix + iz) % 5 === 0 ? 0x3f2e21 : 0x292524;
      }, CHANNEL_PRIMARY);
      g.box(4, 0, 4, 25, 2, 25, 0x1c1917, CHANNEL_PRIMARY);

      // Raised churned mud splash lip around cloven-hoof impact
      g.ellipsoid(mid, 5.2, mid + 1.0, 8.8, 2.4, 9.2, 0x44403c, CHANNEL_PRIMARY);

      // Carve deep twin cloven-hoof print & rear dewclaw dimples down to y = 2
      for (let iy = 2; iy <= 8; iy += 1) {
        for (let iz = 8; iz <= 22; iz += 1) {
          for (let ix = 8; ix <= 21; ix += 1) {
            const inLeft = ix >= 9 && ix <= 13 && iz >= 11 && iz <= 21 && (ix - 9) + (21 - iz) * 0.3 >= 1.0;
            const inRight = ix >= 16 && ix <= 20 && iz >= 11 && iz <= 21 && (20 - ix) + (21 - iz) * 0.3 >= 1.0;
            const inDew = (ix === 10 || ix === 11 || ix === 18 || ix === 19) && (iz === 8 || iz === 9);
            if (inLeft || inRight || inDew) {
              g.clear(ix, iy, iz);
              if (iy === 2) g.set(ix, 1, iz, 0x09090b, CHANNEL_KERATIN); // glossy wet puddle bottom
            }
          }
        }
      }

      // Shed glossy obsidian shards & uprooted wild grass tufts pushed up along leading edge
      for (const [sx, sz, h] of [[6.5, 21.5, 11.5], [23.0, 19.5, 10.5], [8.0, 7.5, 9.5]]) {
        g.sculptSpine(
          [
            { x: sx, y: 4.0, z: sz, rx: 1.8, color: 0x18181b },
            { x: sx + 1.0, y: h, z: sz + 1.2, rx: 0.75, color: 0x6366f1 },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
        );
      }
      g.ellipsoid(21.5, 6.2, 8.5, 2.8, 2.0, 2.4, 0x65a30d, CHANNEL_PRIMARY);
      g.ellipsoid(8.5, 5.4, 23.0, 2.2, 1.5, 2.0, 0x4d7c0f, CHANNEL_PRIMARY);
      g.ellipsoid(22.5, 4.8, 13.5, 2.0, 1.4, 2.0, 0x78716c, CHANNEL_PRIMARY);
    },
  }),

  // 13. silversilk_spider — 洞蛛丝茧 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_silversilk_spider',
    monsterSlug: 'silversilk_spider',
    name: '洞蛛丝茧',
    nameEn: 'Cavern Spider Silversilk Cocoon',
    lore: '钟乳石笋上缠满柔韧银丝与半空卵壳，手指轻弹丝线即知张力方向，抬头便可锁定蛛巢。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'canopy_ambush_detection_and_bowstring_silk_thread',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.025,
    gridDims: [26, 28, 26],
    exactBounds: { min: { x: -0.175, y: 0, z: -0.175 }, max: { x: 0.175, y: 0.425, z: 0.175 } },
    declaredPrimitives: 13,
    declaredVertices: 2588,
    declaredDrawCalls: 2,
    tags: ['monster_track', 'field_track', 'silversilk_spider', 'silk_cocoon', 'cavern_clue'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 10.0, rz: 10.0, baseHex: 0x1e293b, midHex: 0x334155, accentHex: 0x475569, ropeHex: 0x64748b });

      // Damp karst stalagmite pillar + ribbed silver-blue spider silk cocoon & radial tension anchor guy-lines!
      g.sculptSpine(
        [
          { x: mid - 3.5, y: 3.0, z: mid - 2.5, rx: 3.8, color: 0x334155 },
          { x: mid - 2.5, y: 15.0, z: mid - 2.0, rx: 2.4, color: 0x475569 },
          { x: mid - 2.0, y: 23.5, z: mid - 1.8, rx: 1.1, color: 0x64748b },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
      );

      // Spun silversilk cocoon sac adhered against stalagmite
      g.ellipsoid(mid + 1.5, 14.5, mid + 1.2, 5.2, 7.6, 5.2, (_ix, iy) => {
        if (iy % 3 === 0) return 0xbae6fd;
        return iy >= 19 ? 0xf8fafc : 0xe2e8f0;
      }, CHANNEL_KERATIN);

      // Radial anchor silk strands stretched taut to the rock base
      for (const [ax, az] of [[4.0, 6.0], [21.5, 5.5], [5.0, 20.5], [21.5, 20.5], [13.0, 22.0]]) {
        g.sculptSpine(
          [
            { x: mid + 1.5, y: 16.5, z: mid + 1.2, rx: 0.75, color: 0xf8fafc },
            { x: ax, y: 2.5, z: az, rx: 0.65, color: 0x7dd3fc },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
        );
      }
    },
  }),

  // 14. mossback_bear — 岩熊厚掌
  Object.freeze({
    id: 'c6_mhe_part_mossback_bear',
    monsterSlug: 'mossback_bear',
    name: '岩熊厚掌',
    nameEn: 'Boulder Bear Callused Forepaw',
    lore: '掌垫角质厚达数寸且嵌满溪石砂砾，五根弯爪钝而刚猛，鞣制后可做抗震攀岩护手。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'shock_absorbing_climbing_gauntlets_and_brawler_cestus',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.026,
    gridDims: [28, 18, 30],
    exactBounds: { min: { x: -0.195, y: 0, z: -0.221 }, max: { x: 0.195, y: 0.234, z: 0.221 } },
    declaredPrimitives: 11,
    declaredVertices: 2484,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'mossback_bear', 'bear_paw', 'gauntlet_hide'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 10.5, rz: 11.0, baseHex: 0x291d12, midHex: 0x44403c, accentHex: 0x15803d });

      // Broad furred bear forepaw resting palm-upward displaying thick slate metacarpal/digital pads & 5 curved stone claws!
      g.ellipsoid(midX, 6.5, 13.0, 8.2, 3.8, 7.6, (ix, iy, iz) =>
        iy <= 4 && iz <= 8 ? 0x15803d : (ix + iz) % 4 === 0 ? 0x3f2615 : 0x5c3a21,
      CHANNEL_PRIMARY);
      sculptSeveredCrossSection(g, midX, 6.5, 5, 3.4, 'z', 0x4a2f1d);

      // Callused slate palm pad + 5 digital toe pads + 5 heavy curved ivory-stone claws (+Z)
      g.ellipsoid(midX, 10.0, 11.8, 4.8, 1.8, 3.6, 0x57534e, CHANNEL_KERATIN);
      for (const [dx, dz] of [[-5.6, 16.5], [-2.8, 18.2], [0, 18.8], [2.8, 18.2], [5.6, 16.5]]) {
        g.ellipsoid(midX + dx, 9.8, dz, 1.4, 1.4, 1.5, 0x292524, CHANNEL_KERATIN);
        g.sculptSpine(
          [
            { x: midX + dx, y: 8.5, z: dz + 1.0, rx: 1.25, color: 0xa8a29e },
            { x: midX + dx * 1.15, y: 11.2, z: dz + 4.2, rx: 0.95, color: 0xd6cfc2 },
            { x: midX + dx * 1.2, y: 9.4, z: dz + 6.4, rx: 0.6, color: 0x44403c },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
        );
      }
    },
  }),

  // 15. venomcrest_salamander — 火蜥毒腺
  Object.freeze({
    id: 'c6_mhe_part_venomcrest_salamander',
    monsterSlug: 'venomcrest_salamander',
    name: '火蜥毒腺',
    nameEn: 'Salamander Twin Venom Gland',
    lore: '双叶紫囊内晃动着灼热酸毒原液，封入铅玻璃瓶交予药师，能调配腐蚀甲壳的投掷毒雾。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'armor_corroding_acid_flasks_and_antivenom_serum',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.024,
    gridDims: [26, 22, 26],
    exactBounds: { min: { x: -0.168, y: 0, z: -0.168 }, max: { x: 0.168, y: 0.36, z: 0.168 } },
    declaredPrimitives: 3,
    declaredVertices: 2652,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'venomcrest_salamander', 'venom_sac', 'alchemy'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 9.5, rz: 9.5, baseHex: 0x1e1b4b, midHex: 0x3b0764, accentHex: 0x7e22ce, ropeHex: 0x9a3412 });

      // Twin asymmetric distended magenta-violet poison glands connected by glowing orange thermal ducts!
      g.ellipsoid(mid - 4.2, 9.2, mid - 0.5, 4.6, 5.8, 5.0, (_ix, iy) =>
        iy >= 13 ? 0xf0abfc : 0xc026d3,
      CHANNEL_KERATIN);
      g.ellipsoid(mid + 4.4, 10.4, mid + 0.5, 4.8, 6.6, 5.2, (_ix, iy) =>
        iy >= 14 ? 0xe879f9 : 0x9333ea,
      CHANNEL_KERATIN);

      // Bifurcated orange-gold thermal excretory duct & tied ligature knot at top
      g.sculptSpine(
        [
          { x: mid - 4.2, y: 14.0, z: mid, rx: 1.3, color: 0xf97316 },
          { x: mid, y: 18.2, z: mid + 1.5, rx: 1.6, color: 0xfacc15 },
          { x: mid + 4.4, y: 15.2, z: mid + 0.5, rx: 1.3, color: 0xf97316 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 7 }
      );
      g.ellipsoid(mid, 19.5, mid + 1.5, 2.2, 1.5, 2.2, 0x78350f, CHANNEL_PRIMARY);
    },
  }),

  // 16. goldhorn_sandwyrm — 沙蛟金角
  Object.freeze({
    id: 'c6_mhe_part_goldhorn_sandwyrm',
    sculptScale: 0.82,
    monsterSlug: 'goldhorn_sandwyrm',
    name: '沙蛟金角',
    nameEn: 'Sandwyrm Spiraled Goldhorn',
    lore: '螺旋角纹经狂沙常年打磨亮若赤金，敲击时发出低沉共鸣，可车削成穿透重甲的骑枪尖。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'armor_piercing_lance_head_and_earth_sense_tuning_rod',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.025,
    gridDims: [24, 32, 24],
    exactBounds: { min: { x: -0.175, y: 0, z: -0.175 }, max: { x: 0.175, y: 0.625, z: 0.175 } },
    declaredPrimitives: 5,
    declaredVertices: 2432,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'goldhorn_sandwyrm', 'spiral_horn', 'lance_material'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 8.5, rz: 8.5, baseHex: 0x451a03, midHex: 0x78350f, accentHex: 0xb45309 });

      // Weathered draconic frontal skull-boss & tall helical burnished-gold sandwyrm lance-horn!
      g.ellipsoid(mid, 5.2, mid, 5.2, 2.8, 5.2, 0x92400e, CHANNEL_PRIMARY);
      g.sculptSpine(
        [
          { x: mid, y: 6.5, z: mid, rx: 3.6, color: 0xb45309 },
          { x: mid + 0.6, y: 15.0, z: mid + 0.8, rx: 2.5, color: 0xd97706 },
          { x: mid - 0.5, y: 23.5, z: mid - 0.5, rx: 1.5, color: 0xfacc15 },
          { x: mid, y: 30.2, z: mid, rx: 0.65, color: 0xfef9c3 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 10 }
      );

      // Helical raised golden spiral rib wrapping 2.5 turns up the horn shaft!
      const spiralPts = [];
      for (let s = 0; s <= 14; s += 1) {
        const t = s / 14;
        const ang = t * Math.PI * 5.0;
        const r = (1 - t) * 3.2 + 0.5;
        spiralPts.push({
          x: mid + Math.cos(ang) * r,
          y: 7.0 + t * 21.5,
          z: mid + Math.sin(ang) * r,
          rx: Math.max(0.6, (1 - t) * 0.95 + 0.45),
        });
      }
      g.sculptSpine(spiralPts, { color: 0xfef08a, channel: CHANNEL_KERATIN, stepsPerSeg: 4 });
    },
  }),

  // 17. abyss_lantern_shark — 灯鲛荧球
  Object.freeze({
    id: 'c6_mhe_part_abyss_lantern_shark',
    monsterSlug: 'abyss_lantern_shark',
    name: '灯鲛荧球',
    nameEn: 'Lantern Shark Bioluminescent Esca',
    lore: '离体数日依旧散发幽绿冷光，外覆柔韧软骨柄与透明胶膜，矿工与潜渊猎人常挂于腰间照明。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'everbright_abyss_belt_lantern_and_deepsea_bait',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.025,
    gridDims: [24, 30, 28],
    exactBounds: { min: { x: -0.1625, y: 0, z: -0.175 }, max: { x: 0.1625, y: 0.5, z: 0.175 } },
    declaredPrimitives: 9,
    declaredVertices: 2552,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'abyss_lantern_shark', 'glow_esca', 'lantern'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 8.5, rz: 9.5, baseHex: 0x020617, midHex: 0x0f172a, accentHex: 0x1e293b, ropeHex: 0x334155 });

      // Deep-navy dermal denticle skull cartilage base (-Z) + overarching illicium rod suspending glowing esca lantern (+Z)!
      g.ellipsoid(midX, 5.2, 9.5, 4.8, 2.8, 4.8, 0x1e293b, CHANNEL_PRIMARY);
      g.sculptSpine(
        [
          { x: midX, y: 6.5, z: 9.5, rx: 2.2, color: 0x1e293b },
          { x: midX, y: 18.5, z: 8.5, rx: 1.6, color: 0x334155 },
          { x: midX, y: 26.8, z: 14.5, rx: 1.3, color: 0x475569 },
          { x: midX, y: 21.5, z: 20.5, rx: 1.1, color: 0x22d3ee },
        ],
        { channel: CHANNEL_PRIMARY, stepsPerSeg: 9 }
      );

      // Radiant bioluminescent cyan-emerald esca bulb + delicate lure filaments
      g.ellipsoid(midX, 16.5, 20.5, 3.8, 4.6, 3.8, (_ix, iy) =>
        iy >= 18 ? 0x86efac : iy <= 14 ? 0x38bdf8 : 0x22d3ee,
      CHANNEL_KERATIN);
      for (const dx of [-2.2, 0, 2.2]) {
        g.sculptSpine(
          [
            { x: midX + dx, y: 12.8, z: 20.5, rx: 0.7 },
            { x: midX + dx * 1.3, y: 8.8, z: 21.8, rx: 0.55 },
          ],
          { color: 0xa7f3d0, channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
        );
      }
    },
  }),

  // 18. whitefur_snow_ape — 雪猿拳印 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_whitefur_snow_ape',
    sculptScale: 0.64,
    monsterSlug: 'whitefur_snow_ape',
    name: '雪猿拳印',
    nameEn: 'Glacier Ape Shattered Knuckle-Crater',
    lore: '冻岩台面被重拳砸出四指深坑与放射冰裂，坑沿挂着粗硬白毛，预示前方岩架有雪猿群盘踞。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'alpha_troop_size_estimation_and_frost_shard_gather',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.026,
    gridDims: [30, 18, 30],
    exactBounds: { min: { x: -0.221, y: 0, z: -0.221 }, max: { x: 0.221, y: 0.26, z: 0.221 } },
    declaredPrimitives: 9,
    declaredVertices: 2624,
    declaredDrawCalls: 2,
    tags: ['monster_track', 'field_track', 'whitefur_snow_ape', 'knuckle_crater', 'frost_track'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      // Alpine slate & wind-packed snow shelf grounded at y = 0
      g.ellipsoid(mid, 3.5, mid, 12.8, 4.0, 12.8, (_ix, iy) =>
        iy <= 1 ? 0x1e293b : iy <= 3 ? 0x475569 : 0xe2e8f0,
      CHANNEL_PRIMARY);
      g.box(4, 0, 4, 25, 2, 25, 0x1e293b, CHANNEL_PRIMARY);

      // Carve 4-knuckle heavy fist impact crater down into frozen slate
      for (const kx of [9, 13, 17, 21]) {
        for (let iy = 2; iy <= 8; iy += 1) {
          for (let iz = 11; iz <= 18; iz += 1) {
            for (let ix = kx - 1; ix <= kx + 1; ix += 1) {
              g.clear(ix, iy, iz);
              if (iy === 2) g.set(ix, 1, iz, 0x0284c7, CHANNEL_KERATIN);
            }
          }
        }
      }

      // Ejected radial ice-crystal shockwave shards & snagged white snow-ape fur tuft!
      for (const [sx, sz, tx, tz, h] of [
        [7, 9, 4, 5, 13],
        [22, 9, 25, 5, 12],
        [6, 19, 3, 23, 14],
        [23, 19, 26, 23, 13],
      ]) {
        g.sculptSpine(
          [
            { x: sx, y: 4.5, z: sz, rx: 1.8, color: 0x38bdf8 },
            { x: tx, y: h, z: tz, rx: 0.75, color: 0xe0f2fe },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
        );
      }
      g.ellipsoid(15.0, 7.2, 21.5, 3.2, 2.2, 2.2, 0xffffff, CHANNEL_KERATIN);
      g.ellipsoid(8.5, 5.2, 22.0, 2.2, 1.5, 2.2, 0x94a3b8, CHANNEL_PRIMARY);
      g.ellipsoid(21.5, 5.2, 8.0, 2.2, 1.5, 2.2, 0x64748b, CHANNEL_PRIMARY);
      g.ellipsoid(15.0, 5.0, 7.5, 2.0, 1.4, 2.0, 0xbae6fd, CHANNEL_KERATIN);
    },
  }),

  // 19. ironscale_pangolin — 穿山铁鳞
  Object.freeze({
    id: 'c6_mhe_part_ironscale_pangolin',
    sculptScale: 0.78,
    monsterSlug: 'ironscale_pangolin',
    name: '穿山铁鳞',
    nameEn: 'Pangolin Ironplate Scale',
    lore: '铲状黑铁鳞片自带斜角刮痕，敲击声清越如精钢，无需回炉即可叠编成防刺鳞甲裙片。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'puncture_proof_scale_tassets_and_trench_spade_blade',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.025,
    gridDims: [26, 24, 24],
    exactBounds: { min: { x: -0.1875, y: 0, z: -0.1625 }, max: { x: 0.1875, y: 0.475, z: 0.1625 } },
    declaredPrimitives: 7,
    declaredVertices: 2416,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'ironscale_pangolin', 'iron_scale', 'heavy_plate'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 9.5, rz: 8.5, baseHex: 0x27272a, midHex: 0x44403c, accentHex: 0x78716c });

      // Cluster of 3 imbricated spade-shaped dark-iron dermal armor scales with polished bevel edges!
      for (const [cx, topY, zOff, baseCol, rimCol] of [
        [midX - 5.2, 17.5, 10.5, 0x3f3f46, 0xa1a1aa],
        [midX + 5.2, 17.5, 10.5, 0x3f3f46, 0xa1a1aa],
        [midX, 22.5, 12.5, 0x27272a, 0xe4e4e7],
      ]) {
        g.sculptThinMembrane(
          { x: cx - 4.2, y: 4.5, z: zOff },
          { x: cx + 4.2, y: 4.5, z: zOff },
          { x: cx, y: topY, z: zOff - 2.0 },
          { color: baseCol, edgeColor: rimCol, matKey: CHANNEL_KERATIN, thickness: 2, steps: 16 }
        );
        g.sculptSpine(
          [
            { x: cx, y: 4.5, z: zOff + 0.8, rx: 1.3, color: 0x18181b },
            { x: cx, y: topY - 1.0, z: zOff - 1.5, rx: 0.7, color: rimCol },
          ],
          { channel: CHANNEL_KERATIN, stepsPerSeg: 6 }
        );
      }
    },
  }),

  // 20. gloomglow_medusa — 浮母魔核
  Object.freeze({
    id: 'c6_mhe_part_gloomglow_medusa',
    monsterSlug: 'gloomglow_medusa',
    name: '浮母魔核',
    nameEn: 'Drift Medusa Mana Nucleus',
    lore: '多面紫晶核体悬浮于残余胶质触丝间，贴耳可闻细微潮汐脉动，是炼制魔素杖芯的珍品。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'arcane_catalyst_staff_focus_and_levitation_tonic',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.024,
    gridDims: [24, 28, 24],
    exactBounds: { min: { x: -0.156, y: 0, z: -0.156 }, max: { x: 0.156, y: 0.456, z: 0.156 } },
    declaredPrimitives: 13,
    declaredVertices: 3428,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'gloomglow_medusa', 'mana_nucleus', 'arcane_core'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 8.5, rz: 8.5, baseHex: 0x1e1b4b, midHex: 0x3b0764, accentHex: 0x6b21a8, ropeHex: 0x4c1d95 });

      // 5 spiraling bioluminescent gelatinous tentacle tendrils cradling a faceted violet-cyan mana octa-crystal!
      for (let i = 0; i < 5; i += 1) {
        const ang = (i / 5) * Math.PI * 2;
        g.sculptSpine(
          [
            { x: mid + Math.cos(ang) * 5.2, y: 3.5, z: mid + Math.sin(ang) * 5.2, rx: 1.5, color: 0x4c1d95 },
            { x: mid + Math.cos(ang + 0.7) * 6.5, y: 11.5, z: mid + Math.sin(ang + 0.7) * 6.5, rx: 1.1, color: 0x7e22ce },
            { x: mid + Math.cos(ang + 1.3) * 3.8, y: 17.5, z: mid + Math.sin(ang + 1.3) * 3.8, rx: 0.8, color: 0x38bdf8 },
          ],
          { channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
        );
      }

      // Faceted pulsing mana crystal nucleus suspended in the tendril cradle
      g.sculptSpine(
        [
          { x: mid, y: 7.5, z: mid, rx: 1.4, color: 0x9333ea },
          { x: mid, y: 15.5, z: mid, rx: 4.8, color: 0xe879f9 },
          { x: mid, y: 25.5, z: mid, rx: 0.9, color: 0x38bdf8 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
      );
      g.ellipsoid(mid, 15.5, mid, 5.4, 3.2, 5.4, (_ix, iy) =>
        iy >= 17 ? 0xa5f3fc : 0xf0abfc,
      CHANNEL_KERATIN);
    },
  }),

  // 21. redhorn_aurochs — 蛮牛赤角
  Object.freeze({
    id: 'c6_mhe_part_redhorn_aurochs',
    monsterSlug: 'redhorn_aurochs',
    name: '蛮牛赤角',
    nameEn: 'Wild Aurochs Crimson Horn',
    lore: '粗壮弯角通体呈暗血赤色，根部骨环厚实耐冲击，既能裁作重弩弓臂亦可雕成号角。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'siege_arbalest_prod_and_war_signal_horn',
    requiredGuildPlateRank: 'B',
    voxelSizeMeters: 0.025,
    gridDims: [24, 28, 30],
    exactBounds: { min: { x: -0.1625, y: 0, z: -0.2125 }, max: { x: 0.1625, y: 0.475, z: 0.2125 } },
    declaredPrimitives: 3,
    declaredVertices: 2640,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'redhorn_aurochs', 'crimson_horn', 'bow_limb'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptSpecimenCradle(g, { rx: 8.5, rz: 10.5, baseHex: 0x18181b, midHex: 0x292524, accentHex: 0x78350f });

      // Blackened annular horn root (-Z) with hollow ivory marrow ring + massive sweeping blood-crimson horn arc (+Z)!
      g.sculptSpine(
        [
          { x: midX, y: 6.8, z: 7.0, rx: 4.4, color: 0x18181b },
          { x: midX - 1.5, y: 9.5, z: 13.5, rx: 3.8, color: 0x7f1d1d },
          { x: midX + 1.2, y: 16.8, z: 20.5, rx: 2.8, color: 0xb91c1c },
          { x: midX, y: 25.5, z: 25.5, rx: 1.1, color: 0xfca5a5 },
        ],
        {
          channel: CHANNEL_KERATIN,
          stepsPerSeg: 10,
          colorFn: (t, _x, _y, z) => {
            if (t < 0.22) return 0x1c1917;
            if (Math.round(z) % 4 === 0 && t < 0.7) return 0x7f1d1d; // growth rings
            return t > 0.85 ? 0xfca5a5 : 0xdc2626;
          },
        }
      );
      sculptSeveredCrossSection(g, midX, 6.8, 5, 4.0, 'z', 0x18181b);
    },
  }),

  // 22. greywing_stonebeast — 石兽翼骨
  Object.freeze({
    id: 'c6_mhe_part_greywing_stonebeast',
    monsterSlug: 'greywing_stonebeast',
    name: '石兽翼骨',
    nameEn: 'Stonebeast Calcified Wing-Spar',
    lore: '钙化翼骨断面致密似青灰花岗岩，中空骨腔却意外轻巧，最宜充当巨剑剑脊与大盾骨架。',
    category: 'relic',
    partKind: 'carvable_trophy',
    craftUsage: 'greatsword_fuller_spine_and_pavise_frame',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.026,
    gridDims: [30, 26, 22],
    exactBounds: { min: { x: -0.234, y: 0, z: -0.143 }, max: { x: 0.234, y: 0.468, z: 0.143 } },
    declaredPrimitives: 7,
    declaredVertices: 2160,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'carvable_trophy', 'greywing_stonebeast', 'wing_bone', 'stone_bone'],
    sculpt(g) {
      sculptSpecimenCradle(g, { rx: 11.5, rz: 7.5, baseHex: 0x27272a, midHex: 0x52525b, accentHex: 0x34d399, ropeHex: 0x78716c });

      // Calcified humerus condyle joint (x=6) -> angled ulna spar -> wrist claw apex (x=17, y=23) -> 2 radiating wing phalanges + ragged slate membrane!
      const hum = { x: 6.5, y: 5.2, z: 10.5 };
      const wrist = { x: 16.5, y: 21.5, z: 10.5 };
      const tipA = { x: 26.5, y: 17.5, z: 10.5 };
      const tipB = { x: 24.0, y: 7.5, z: 11.0 };

      g.sculptThinMembrane(hum, wrist, tipB, {
        color: 0x52525b,
        edgeColor: 0x3f3f46,
        matKey: CHANNEL_PRIMARY,
        thickness: 1,
        steps: 18,
      });
      g.sculptThinMembrane(wrist, tipA, tipB, {
        color: 0x71717a,
        edgeColor: 0x3f3f46,
        matKey: CHANNEL_PRIMARY,
        thickness: 1,
        steps: 16,
      });

      g.sculptSpine(
        [
          { ...hum, rx: 2.6, color: 0xa8a29e },
          { ...wrist, rx: 2.0, color: 0xe7e5e4 },
          { ...tipA, rx: 1.0, color: 0xd6d3d1 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 9 }
      );
      g.sculptSpine(
        [
          { ...wrist, rx: 1.6, color: 0xe7e5e4 },
          { ...tipB, rx: 0.9, color: 0xd6d3d1 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 8 }
      );
      // Emerald mineral crystal vein & hooked thumb-claw at wrist apex
      g.sculptSpine(
        [
          { x: wrist.x, y: wrist.y + 0.5, z: wrist.z, rx: 1.3, color: 0x34d399 },
          { x: wrist.x - 2.0, y: wrist.y + 3.5, z: wrist.z + 1.5, rx: 0.7, color: 0xa7f3d0 },
        ],
        { channel: CHANNEL_KERATIN, stepsPerSeg: 5 }
      );
    },
  }),

  // 23. sandstone_boa — 土蟒蜕皮 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_sandstone_boa',
    monsterSlug: 'sandstone_boa',
    name: '土蟒蜕皮',
    nameEn: 'Sandstone Boa Shed Husk',
    lore: '半埋黄沙的干爽空心蛇蜕保留着完整菱斑腹鳞，鳞径宽阔说明本体已长成盘踞洞底的巨蟒。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'lair_girth_assessment_and_waterproof_scabbard_wrap',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.026,
    gridDims: [30, 18, 32],
    exactBounds: { min: { x: -0.221, y: 0, z: -0.26 }, max: { x: 0.221, y: 0.234, z: 0.26 } },
    declaredPrimitives: 3,
    declaredVertices: 2864,
    declaredDrawCalls: 2,
    tags: ['monster_track', 'field_track', 'sandstone_boa', 'shed_skin', 'desert_clue'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // Rippled desert ochre dune bed with sandstone outcrop grounded at y = 0
      g.ellipsoid(midX, 2.8, 15.5, 12.5, 3.2, 13.5, (ix, iy, iz) => {
        if (iy === 0) return 0x78350f;
        return (ix + iz) % 4 === 0 ? 0xb45309 : 0xd97706;
      }, CHANNEL_PRIMARY);
      g.box(4, 0, 4, 25, 1, 27, 0x78350f, CHANNEL_PRIMARY);
      g.ellipsoid(6.5, 5.2, 10.5, 3.2, 2.8, 3.4, 0x92400e, CHANNEL_PRIMARY);
      g.ellipsoid(23.5, 4.8, 22.0, 2.6, 2.0, 2.8, 0x57534e, CHANNEL_PRIMARY);
      g.ellipsoid(22.5, 4.4, 8.5, 2.2, 1.6, 2.2, 0x65a30d, CHANNEL_PRIMARY);
      g.ellipsoid(7.5, 4.2, 23.5, 2.2, 1.5, 2.2, 0xc29b61, CHANNEL_KERATIN);

      // S-curved hollow translucent-papery shed snakeskin husk arching out of the sand!
      const huskPts = [
        { x: midX - 2.5, y: 5.5, z: 5.5, rx: 4.2 },
        { x: midX + 2.2, y: 7.5, z: 15.5, rx: 4.6 },
        { x: midX - 1.5, y: 6.2, z: 25.5, rx: 4.0 },
      ];
      g.sculptSpine(huskPts, {
        channel: CHANNEL_KERATIN,
        stepsPerSeg: 10,
        colorFn: (_t, x, _y, z) => ((Math.round(x) + Math.round(z)) % 4 === 0 ? 0xa16207 : 0xfef3c7),
      });
      // Carve hollow inner lumen tunnel along the S-curve so it reads unmistakably as an empty shed skin!
      for (let iz = 4; iz <= 27; iz += 1) {
        const t = (iz - 5.5) / 20.0;
        const cx = midX + Math.sin(t * Math.PI) * 2.2 - (1 - Math.sin(t * Math.PI)) * 1.5;
        const cy = 5.8 + Math.sin(t * Math.PI) * 1.6;
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dx, dy) <= 2.1 && Math.round(cy + dy) >= 4) {
              g.clear(Math.round(cx + dx), Math.round(cy + dy), iz);
            }
          }
        }
      }
    },
  }),

  // 24. jadescale_waterbeast — 水兽巢卵 (field_track, prop)
  Object.freeze({
    id: 'c6_mhe_track_jadescale_waterbeast',
    monsterSlug: 'jadescale_waterbeast',
    name: '水兽巢卵',
    nameEn: 'Waterbeast Reed-Nest Eggshell Trace',
    lore: '芦苇泥滩压出宽阔腹滑沟槽，草窝内残留带翠斑的半裂软壳，粘液腥湿表明母兽就在近水潜伏。',
    category: 'prop',
    partKind: 'field_track',
    craftUsage: 'brood_marsh_ambush_warning_and_mucus_waterproofing',
    requiredGuildPlateRank: 'C',
    voxelSizeMeters: 0.026,
    gridDims: [30, 20, 30],
    exactBounds: { min: { x: -0.221, y: 0, z: -0.221 }, max: { x: 0.221, y: 0.26, z: 0.221 } },
    declaredPrimitives: 27,
    declaredVertices: 2288,
    declaredDrawCalls: 2,
    tags: ['monster_track', 'field_track', 'jadescale_waterbeast', 'nest_eggshell', 'marsh_clue'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      // Wet delta mudbank grounded at y = 0 + woven golden reed-stem brood nest ring!
      g.ellipsoid(mid, 2.5, mid, 12.6, 2.8, 12.6, (_ix, iy) => (iy === 0 ? 0x1c1917 : 0x3f2e21), CHANNEL_PRIMARY);
      g.box(4, 0, 4, 25, 1, 25, 0x1c1917, CHANNEL_PRIMARY);

      for (let i = 0; i < 10; i += 1) {
        const ang0 = (i / 10) * Math.PI * 2;
        const ang1 = ang0 + 0.7;
        g.sculptSpine(
          [
            { x: mid + Math.cos(ang0) * 8.8, y: 4.5, z: mid + Math.sin(ang0) * 8.8, rx: 1.9 },
            { x: mid + Math.cos(ang1) * 8.8, y: 5.2, z: mid + Math.sin(ang1) * 8.8, rx: 1.8 },
          ],
          { color: i % 2 === 0 ? 0xa16207 : 0xca8a04, channel: CHANNEL_PRIMARY, stepsPerSeg: 5 }
        );
      }

      // Standing marsh cattail reed stalks on back rim
      for (const [rx, rz, topY] of [[6.5, 8.0, 18.0], [8.5, 6.5, 15.5], [22.5, 8.5, 16.5]]) {
        g.sculptSpine(
          [
            { x: rx, y: 4.0, z: rz, rx: 0.8, color: 0x4d7c0f },
            { x: rx + 0.6, y: topY, z: rz - 0.5, rx: 0.65, color: 0x65a30d },
          ],
          { channel: CHANNEL_PRIMARY, stepsPerSeg: 7 }
        );
      }

      // 1 intact jade-speckled leathery egg + 1 hatched cracked hollow eggshell half in nest center!
      g.ellipsoid(mid - 3.2, 7.8, mid - 1.0, 3.2, 4.4, 3.2, (ix, iy, iz) =>
        (ix + iy + iz) % 4 === 0 ? 0x10b981 : 0xfafaf9,
      CHANNEL_KERATIN);

      g.ellipsoid(mid + 3.4, 6.8, mid + 1.8, 3.4, 3.8, 3.4, (ix, iy, iz) => {
        if (iy >= 8 && (ix + iz) % 2 === 0) return null; // jagged hatched crown
        return (ix + iz) % 3 === 0 ? 0x34d399 : 0xe2e8f0;
      }, CHANNEL_KERATIN);
      for (let iy = 6; iy <= 11; iy += 1) {
        for (let iz = Math.round(mid); iz <= Math.round(mid + 3); iz += 1) {
          for (let ix = Math.round(mid + 2); ix <= Math.round(mid + 5); ix += 1) {
            g.clear(ix, iy, iz);
          }
        }
      }
    },
  }),
]);
