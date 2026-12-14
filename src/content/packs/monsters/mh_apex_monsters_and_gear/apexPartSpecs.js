/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/apexPartSpecs.js
 * V2 High-Craft Resculpt of 16 Breakable Monster Trophy Parts (`c7_apex_part_<apexFamilySlug>`,
 * `category: 'relic'`, `voxelSizeMeters: 0.025-0.032m`, `1,800-3,050` LOD0 vertices with 26-neighbor
 * Baked AO and >= 7 distinct material shades).
 *
 * Strictly 1:1:1 linked with `apexMonsterSpecs.js` and `apexGearSpecs.js` via `apexFamilySlug`.
 */

import { CH_BASE, CH_HARD, anatomicalColorFn } from './apexVoxelMesher.js';

function sculptGuildTrophyCradle(g, cx, cz, rx = 5.0, rz = 5.0) {
  g.ellipsoid(
    cx,
    1.6,
    cz,
    rx,
    1.8,
    rz,
    (_x, y) => (y <= 1 ? 0x1e293b : 0x334155),
    CH_BASE
  );
  const bx = Math.max(2, Math.floor(rx - 1));
  const bz = Math.max(2, Math.floor(rz - 1));
  g.set(cx - bx, 1, cz, 0xb45309, CH_HARD);
  g.set(cx + bx, 1, cz, 0xb45309, CH_HARD);
  g.set(cx, 1, cz - bz, 0xb45309, CH_HARD);
  g.set(cx, 2, cz + bz, 0xfbbf24, CH_HARD);
}

export const APEX_PART_SPECS = Object.freeze([
  // =========================================================================
  // 1. 雪原冻土家族 (3 Breakable Trophy Parts)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_part_icecrown_mammoth',
    apexFamilySlug: 'icecrown_mammoth',
    partSlot: 'jaw',
    breakDamageType: 'fire_bludgeoning',
    name: '猛犸冻长牙',
    nameEn: 'Mammoth Permafrost Tusk',
    lore: '断面缠绕万年冻霜纹理，握持沉甸似玄铁且寒气不散，整根箍铁后可直接充当重战锤槌身。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.028,
    gridDims: [23, 32, 35],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.126, y: 0, z: -0.364 }), max: Object.freeze({ x: 0.126, y: 0.84, z: 0.364 }) }),
    declaredPrimitives: 62,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'tundra_permafrost', 'icecrown_mammoth', 'jaw'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 9, 4.8, 4.8);
      g.ellipsoid(mx, 4, 9, 3.8, 2.8, 3.8, 0x54361f, CH_BASE);
      g.spine(
        [
          { x: mx, y: 5,  z: 10, rx: 2.6, ry: 2.6, rz: 2.6 },
          { x: mx, y: 9,  z: 18, rx: 2.1, ry: 2.1, rz: 2.2 },
          { x: mx, y: 16, z: 25, rx: 1.7, ry: 1.7, rz: 1.8 },
          { x: mx, y: 24, z: 29, rx: 1.25, ry: 1.25, rz: 1.3 },
          { x: mx, y: 29, z: 27, rx: 0.9, ry: 0.9, rz: 0.95 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 10,
          colorFn: (_x, y, z) => {
            if (z === 14 || z === 22) return 0x475569;
            return y > 21 ? 0xbae6fd : 0xf1f5f9;
          },
        }
      );
      g.line6(mx, 10, 19, mx, 28, 28, 0x38bdf8, CH_HARD, false);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_frostwing_icedrake',
    apexFamilySlug: 'frostwing_icedrake',
    partSlot: 'wing_membrane',
    breakDamageType: 'fire_slashing',
    name: '冰脊霜翼膜',
    nameEn: 'Icedrake Frost-Wing Membrane',
    lore: '坚韧灰蓝翼皮表层嵌满细碎锋利冰晶，折叠锻压入刀脊后既轻盈又能令斩击附带刺骨寒霜。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.028,
    gridDims: [35, 30, 21],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.364, y: 0, z: -0.126 }), max: Object.freeze({ x: 0.364, y: 0.784, z: 0.126 }) }),
    declaredPrimitives: 62,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'tundra_permafrost', 'frostwing_icedrake', 'wing_membrane'],
    sculpt(g) {
      sculptGuildTrophyCradle(g, 14, 10, 7.5, 4.2);
      const hub = { x: 8, y: 4, z: 10 };
      const f1 = { x: 6, y: 27, z: 10 };
      const f2 = { x: 20, y: 25, z: 10 };
      const f3 = { x: 31, y: 15, z: 10 };
      const baseEnd = { x: 21, y: 3, z: 10 };

      g.membrane(hub, f1, f2, { ch: CH_HARD, thickness: 1, color: 0x38bdf8, edgeColor: 0xe0f2fe });
      g.membrane(hub, f2, f3, { ch: CH_HARD, thickness: 1, color: 0x7dd3fc, edgeColor: 0xe0f2fe });
      g.membrane(hub, f3, baseEnd, { ch: CH_HARD, thickness: 1, color: 0x0284c7, edgeColor: 0xbae6fd });

      for (const tip of [f1, f2, f3]) {
        g.spine(
          [
            { ...hub, rx: 1.25, ry: 1.25, rz: 1.25 },
            { ...tip, rx: 0.85, ry: 0.85, rz: 0.85 },
          ],
          { ch: CH_BASE, stepsPerSeg: 11, colorFn: (_x, _y, _z, t) => (t > 0.65 ? 0xe2e8f0 : 0x64748b) }
        );
      }
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_avalanche_sabertooth',
    apexFamilySlug: 'avalanche_sabertooth',
    partSlot: 'jaw',
    breakDamageType: 'fire_bludgeoning',
    name: '剑齿寒霜牙',
    nameEn: 'Sabertooth Hoarfrost Fang',
    lore: '修长弧形犬齿内部中空凝满白霜髓液，天然血槽锋锐异常，成对打磨即可化作破冰双刺刃。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.025,
    gridDims: [23, 36, 27],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.1375, y: 0, z: -0.225 }), max: Object.freeze({ x: 0.1375, y: 0.85, z: 0.225 }) }),
    declaredPrimitives: 60,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'tundra_permafrost', 'avalanche_sabertooth', 'jaw'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 10, 4.8, 4.8);
      g.ellipsoid(mx, 4, 10, 3.6, 2.5, 3.8, 0x64748b, CH_BASE);
      g.spine(
        [
          { x: mx, y: 5,  z: 10, rx: 2.5, ry: 2.4, rz: 3.0 },
          { x: mx, y: 13, z: 13, rx: 2.0, ry: 2.1, rz: 2.5 },
          { x: mx, y: 22, z: 17, rx: 1.5, ry: 1.6, rz: 2.0 },
          { x: mx, y: 30, z: 21, rx: 1.0, ry: 1.1, rz: 1.2 },
          { x: mx, y: 33, z: 23, rx: 0.85, ry: 0.85, rz: 0.9 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 10,
          colorFn: (x, y) => {
            if (Math.abs(x - mx) >= 2 && y > 9 && y < 26) return 0x0284c7;
            return y > 24 ? 0xbae6fd : 0xf8fafc;
          },
        }
      );
      g.symSpine(
        [
          { x: mx - 2, y: 4, z: 11, rx: 1.05, ry: 1.05, rz: 1.05 },
          { x: mx - 5, y: 11, z: 9, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 5, color: 0x38bdf8 }
      );
    },
  }),

  // =========================================================================
  // 2. 大漠黄沙家族 (3 Breakable Trophy Parts)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_part_sandstorm_hornwhale',
    apexFamilySlug: 'sandstorm_hornwhale',
    partSlot: 'horn',
    breakDamageType: 'ice_sonic_piercing',
    name: '沙鲸螺旋角',
    nameEn: 'Hornwhale Spiral Drill-Horn',
    lore: '粗壮角体自带深邃螺旋导沙槽，质地坚密耐高速摩擦，车削掏空后正是螺旋突击长枪主干。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.028,
    gridDims: [25, 38, 25],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.154, y: 0, z: -0.154 }), max: Object.freeze({ x: 0.154, y: 0.98, z: 0.154 }) }),
    declaredPrimitives: 62,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'great_sand_sea', 'sandstorm_hornwhale', 'horn'],
    sculpt(g) {
      const mx = g.midX;
      const mz = Math.floor(g.dimZ / 2);
      sculptGuildTrophyCradle(g, mx, mz, 5.2, 5.2);
      g.ellipsoid(mx, 4, mz, 4.2, 2.4, 4.2, 0x78350f, CH_BASE);
      g.spine(
        [
          { x: mx, y: 5,  z: mz, rx: 3.4, ry: 3.0, rz: 3.4 },
          { x: mx, y: 15, z: mz, rx: 2.5, ry: 2.5, rz: 2.5 },
          { x: mx, y: 25, z: mz, rx: 1.7, ry: 1.7, rz: 1.7 },
          { x: mx, y: 34, z: mz, rx: 0.9, ry: 0.9, rz: 0.9 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 12,
          colorFn: (x, y, z) => {
            const ang = Math.atan2(z - mz, x - mx);
            const helix = Math.sin(ang * 2 + y * 0.45);
            if (helix > 0.55) return 0xfef08a;
            if (helix < -0.55) return 0x92400e;
            return 0xd97706;
          },
        }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_goldplate_scorpking',
    apexFamilySlug: 'goldplate_scorpking',
    partSlot: 'carapace',
    breakDamageType: 'thunder_bludgeoning',
    name: '巨蝎鎏金螯',
    nameEn: 'Scorpking Gilded Great-Chela',
    lore: '金黄几丁质螯壳厚达数寸且弧面平滑，刀剑难留划痕，剖开镶上握把便是一面坚不可摧重塔盾。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.028,
    gridDims: [25, 26, 35],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.126, y: 0, z: -0.406 }), max: Object.freeze({ x: 0.126, y: 0.42, z: 0.406 }) }),
    declaredPrimitives: 62,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'great_sand_sea', 'goldplate_scorpking', 'carapace'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 14, 4.8, 6.2);
      g.spine(
        [
          { x: mx, y: 5, z: 6,  rx: 2.6, ry: 2.5, rz: 2.6 },
          { x: mx, y: 7, z: 14, rx: 4.0, ry: 3.6, rz: 4.0 },
          { x: mx, y: 8, z: 21, rx: 3.4, ry: 3.1, rz: 3.4 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 8,
          colorFn: anatomicalColorFn({
            dorsalHex: 0xfacc15,
            flankHex: 0xd97706,
            bellyHex: 0x78350f,
          }),
        }
      );
      g.spine(
        [
          { x: mx, y: 10, z: 20, rx: 2.2, ry: 1.7, rz: 2.2 },
          { x: mx, y: 13, z: 26, rx: 1.5, ry: 1.4, rz: 1.7 },
          { x: mx, y: 11, z: 31, rx: 0.9, ry: 0.9, rz: 1.0 },
        ],
        { ch: CH_HARD, stepsPerSeg: 7, color: 0xf59e0b }
      );
      g.spine(
        [
          { x: mx, y: 5, z: 20, rx: 2.0, ry: 1.5, rz: 2.0 },
          { x: mx, y: 4, z: 26, rx: 1.4, ry: 1.2, rz: 1.6 },
          { x: mx, y: 6, z: 30, rx: 0.9, ry: 0.9, rz: 1.0 },
        ],
        { ch: CH_HARD, stepsPerSeg: 7, color: 0x92400e }
      );
      for (const zt of [24, 27, 29]) {
        g.set(mx, 9, zt, 0xfef9c3, CH_BASE);
      }
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_redsand_frilldrake',
    apexFamilySlug: 'redsand_frilldrake',
    partSlot: 'wing_membrane',
    breakDamageType: 'ice_piercing',
    name: '扇龙隔热褶',
    nameEn: 'Frilldrake Thermal Hood-Fold',
    lore: '柔韧赤红扇皮布满中空散热气腔，烈日炙烤亦清凉透气，裁制大氅最宜沙海远行防暑挡风。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.028,
    gridDims: [37, 30, 21],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.434, y: 0, z: -0.126 }), max: Object.freeze({ x: 0.434, y: 0.784, z: 0.126 }) }),
    declaredPrimitives: 60,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'great_sand_sea', 'redsand_frilldrake', 'wing_membrane'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 10, 6.2, 4.2);
      g.ellipsoid(mx, 4, 10, 4.5, 2.4, 3.0, 0x7c2d12, CH_BASE);
      const hub = { x: mx, y: 5, z: 10 };
      const topC = { x: mx, y: 27, z: 10 };
      const topSide = { x: mx - 10, y: 24, z: 10 };
      const lowSide = { x: 3, y: 12, z: 10 };

      g.symMembrane(hub, topC, topSide, { ch: CH_HARD, thickness: 1, color: 0xdc2626, edgeColor: 0xfacc15 });
      g.symMembrane(hub, topSide, lowSide, { ch: CH_HARD, thickness: 1, color: 0xf97316, edgeColor: 0xfacc15 });

      g.spine([{ ...hub, rx: 1.1 }, { ...topC, rx: 0.85 }], { ch: CH_BASE, stepsPerSeg: 10, color: 0xfed7aa });
      g.symSpine([{ ...hub, rx: 1.0 }, { ...topSide, rx: 0.85 }], { ch: CH_BASE, stepsPerSeg: 10, color: 0xfed7aa });
      g.symSpine([{ ...hub, rx: 0.95 }, { ...lowSide, rx: 0.85 }], { ch: CH_BASE, stepsPerSeg: 10, color: 0xfed7aa });
    },
  }),

  // =========================================================================
  // 3. 深海怒潮家族 (3 Breakable Trophy Parts)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_part_riptide_seawyrm',
    apexFamilySlug: 'riptide_seawyrm',
    partSlot: 'carapace',
    breakDamageType: 'thunder_slashing',
    name: '海蛇逆浪鳞',
    nameEn: 'Seawyrm Riptide Scaleplate',
    lore: '青蓝鳞片富有惊人回弹韧性且滴水不沾，顺纹理胶合压制成反曲弓臂可射出破浪强矢。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.026,
    gridDims: [29, 32, 23],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.169, y: 0, z: -0.117 }), max: Object.freeze({ x: 0.169, y: 0.754, z: 0.117 }) }),
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'abyssal_storm_sea', 'riptide_seawyrm', 'carapace'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 11, 5.8, 4.4);
      g.ellipsoid(mx, 10, 10, 6.6, 5.8, 2.0, (_x, y) => (y > 13 ? 0x22d3ee : 0x0284c7), CH_HARD);
      g.ellipsoid(mx, 18, 11, 5.0, 5.4, 1.9, (_x, y) => (y > 21 ? 0xa5f3fc : 0x0ea5e9), CH_HARD);
      g.ellipsoid(mx, 24, 12, 3.2, 4.2, 1.7, 0xbae6fd, CH_HARD);
      g.spine(
        [
          { x: mx, y: 4,  z: 12, rx: 1.0, ry: 1.2, rz: 1.4 },
          { x: mx, y: 17, z: 13, rx: 0.9, ry: 1.2, rz: 1.4 },
          { x: mx, y: 28, z: 13, rx: 0.85, ry: 0.9, rz: 1.0 },
        ],
        { ch: CH_BASE, stepsPerSeg: 10, color: 0xe0f2fe }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_ironbeak_hammershark',
    apexFamilySlug: 'ironbeak_hammershark',
    partSlot: 'jaw',
    breakDamageType: 'thunder_bludgeoning',
    name: '锤鲛铁骨吻',
    nameEn: 'Hammershark Iron Cephalofoil',
    lore: '宽扁吻骨富含深海铁质矿砂，比重远超寻常兽骨，横装于长柄顶端便是天生碎甲重锤。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.028,
    gridDims: [37, 22, 25],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.462, y: 0, z: -0.126 }), max: Object.freeze({ x: 0.462, y: 0.42, z: 0.126 }) }),
    declaredPrimitives: 60,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'abyssal_storm_sea', 'ironbeak_hammershark', 'jaw'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 12, 4.8, 4.8);
      g.ellipsoid(mx, 6, 12, 3.4, 3.8, 3.6, 0x475569, CH_BASE);
      g.symSpine(
        [
          { x: mx,      y: 11, z: 12, rx: 2.8, ry: 2.3, rz: 3.2 },
          { x: mx - 8,  y: 12, z: 14, rx: 2.3, ry: 2.0, rz: 2.9 },
          { x: mx - 15, y: 13, z: 12, rx: 1.9, ry: 1.8, rz: 2.6 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 10,
          colorFn: (_x, y, z) => {
            if (z >= 16) return 0xe4e4e7;
            return y >= 13 ? 0x27272a : 0x52525b;
          },
        }
      );
      g.symEllipsoid(mx - 15, 13, 13, 1.2, 1.2, 1.4, 0x38bdf8, CH_BASE);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_coralback_seaturtle',
    apexFamilySlug: 'coralback_seaturtle',
    partSlot: 'carapace',
    breakDamageType: 'bludgeoning_thunder',
    name: '海龟珊瑚背',
    nameEn: 'Seaturtle Living-Coral Carapace',
    lore: '青灰龟甲与活体赤青石珊瑚共生钙化为一体，既能卸开重击又能导散雷电，宜锻造护胸重铠。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.030,
    gridDims: [27, 26, 27],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.195, y: 0, z: -0.195 }), max: Object.freeze({ x: 0.195, y: 0.69, z: 0.195 }) }),
    declaredPrimitives: 64,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'abyssal_storm_sea', 'coralback_seaturtle', 'carapace'],
    sculpt(g) {
      const mx = g.midX;
      const mz = Math.floor(g.dimZ / 2);
      sculptGuildTrophyCradle(g, mx, mz, 5.0, 5.0);
      g.ellipsoid(mx, 4, mz, 6.2, 3.0, 6.8, (_x, y) => {
        if (y <= 3) return 0xfef3c7;
        return y >= 6 ? 0x134e4a : 0x115e59;
      }, CH_BASE);
      g.spine(
        [
          { x: mx, y: 6,  z: mz, rx: 1.25, ry: 1.25, rz: 1.25 },
          { x: mx, y: 15, z: mz - 2, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx, y: 22, z: mz - 3, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 7, colorFn: (_x, y) => (y > 17 ? 0xa5f3fc : 0x22d3ee) }
      );
      g.symSpine(
        [
          { x: mx - 3, y: 6, z: mz + 2, rx: 1.05, ry: 1.05, rz: 1.05 },
          { x: mx - 6, y: 16, z: mz + 4, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 6, color: 0xf43f5e }
      );
      g.symSpine(
        [
          { x: mx - 3, y: 6, z: mz - 2, rx: 1.0, ry: 1.0, rz: 1.0 },
          { x: mx - 6, y: 14, z: mz - 4, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 6, color: 0xfb923c }
      );
    },
  }),

  // =========================================================================
  // 4. 火山熔岩家族 (4 Breakable Trophy Parts)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_part_magmacrown_tyrant',
    apexFamilySlug: 'magmacrown_tyrant',
    partSlot: 'horn',
    breakDamageType: 'water_ice_bludgeoning',
    name: '暴蜥熔岩冠',
    nameEn: 'Tyrant Saurian Magmacrown',
    lore: '黑曜角冠裂隙内依旧流淌暗红余温，硬度堪比精炼黑钢，整冠掏空衬皮即可铸成威慑重战盔。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.028,
    gridDims: [27, 26, 25],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.238, y: 0, z: -0.168 }), max: Object.freeze({ x: 0.238, y: 0.672, z: 0.168 }) }),
    declaredPrimitives: 62,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'volcanic_magma_rift', 'magmacrown_tyrant', 'horn'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 13, 5.4, 4.4);
      g.spine(
        [
          { x: mx - 5, y: 4, z: 12, rx: 1.9, ry: 1.8, rz: 2.1 },
          { x: mx,     y: 5, z: 14, rx: 2.5, ry: 2.2, rz: 2.5 },
          { x: mx + 5, y: 4, z: 12, rx: 1.9, ry: 1.8, rz: 2.1 },
        ],
        { ch: CH_BASE, stepsPerSeg: 7, colorFn: (_x, y) => (y <= 4 ? 0x7f1d1d : 0x18181b) }
      );
      g.spine(
        [
          { x: mx, y: 6,  z: 14, rx: 1.55, ry: 1.55, rz: 1.55 },
          { x: mx, y: 15, z: 10, rx: 1.1,  ry: 1.1,  rz: 1.1 },
          { x: mx, y: 23, z: 6,  rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 8,
          colorFn: (_x, y) => (y > 18 ? 0xfef08a : y > 10 ? 0xf97316 : 0x27272a),
        }
      );
      g.symSpine(
        [
          { x: mx - 4, y: 5,  z: 12, rx: 1.25, ry: 1.25, rz: 1.25 },
          { x: mx - 9, y: 18, z: 6,  rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 7,
          colorFn: (_x, y) => (y > 14 ? 0xfacc15 : 0xea580c),
        }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_ashplume_firebird',
    apexFamilySlug: 'ashplume_firebird',
    partSlot: 'wing_membrane',
    breakDamageType: 'water_piercing',
    name: '火鸟余烬羽',
    nameEn: 'Firebird Glowing Ember-Plume',
    lore: '暗灰羽片末端常年跃动温润火星而不灼伤布帛，层叠编织成披风可抵御火山毒烟与严寒。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.025,
    gridDims: [29, 42, 21],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.2625, y: 0, z: -0.1125 }), max: Object.freeze({ x: 0.2625, y: 1.025, z: 0.1125 }) }),
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'volcanic_magma_rift', 'ashplume_firebird', 'wing_membrane'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 10, 4.8, 4.4);
      g.spine(
        [
          { x: mx, y: 3,  z: 10, rx: 1.4, ry: 1.4, rz: 1.4 },
          { x: mx, y: 21, z: 10, rx: 1.05, ry: 1.05, rz: 1.05 },
          { x: mx, y: 38, z: 10, rx: 0.88, ry: 0.88, rz: 0.88 },
        ],
        { ch: CH_BASE, stepsPerSeg: 13, colorFn: (_x, y) => (y > 26 ? 0xfacc15 : 0x3f3f46) }
      );
      g.symMembrane(
        { x: mx, y: 7, z: 10 },
        { x: 4, y: 19, z: 10 },
        { x: mx, y: 25, z: 10 },
        { ch: CH_BASE, thickness: 1, color: 0x52525b, edgeColor: 0xea580c }
      );
      g.symMembrane(
        { x: mx, y: 20, z: 10 },
        { x: 5, y: 31, z: 10 },
        { x: mx, y: 40, z: 10 },
        { ch: CH_HARD, thickness: 1, color: 0xea580c, edgeColor: 0xfef08a }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_blacksteel_taildrake',
    apexFamilySlug: 'blacksteel_taildrake',
    partSlot: 'tail',
    breakDamageType: 'ice_slashing',
    name: '锤龙黑钢尾',
    nameEn: 'Taildrake Blacksteel Tail-Mace',
    lore: '尾节外壳融结了高纯度磁铁矿渣，沉重刚猛自带粗粝刃棱，炉火略加锻打即可成断尾巨剑。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.030,
    gridDims: [27, 20, 31],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.345, y: 0, z: -0.33 }), max: Object.freeze({ x: 0.345, y: 0.3, z: 0.33 }) }),
    declaredPrimitives: 60,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'volcanic_magma_rift', 'blacksteel_taildrake', 'tail'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 14, 4.8, 6.0);
      g.spine(
        [
          { x: mx, y: 4, z: 24, rx: 2.1, ry: 2.0, rz: 2.1 },
          { x: mx, y: 5, z: 17, rx: 2.5, ry: 2.3, rz: 2.4 },
        ],
        { ch: CH_BASE, stepsPerSeg: 5, colorFn: (_x, _y, z) => (z >= 24 ? 0xe7e5e4 : 0x52525b) }
      );
      g.ellipsoid(mx, 6, 11, 3.9, 3.6, 5.4, (_x, y) => (y >= 9 ? 0xf97316 : 0x18181b), CH_HARD);
      g.symMembrane(
        { x: mx - 3, y: 6, z: 16 },
        { x: 2, y: 6, z: 10 },
        { x: mx - 3, y: 6, z: 5 },
        { ch: CH_HARD, thickness: 1, color: 0xd4d4d8, edgeColor: 0xf8fafc }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_brimstone_twinsalamander',
    apexFamilySlug: 'brimstone_twinsalamander',
    partSlot: 'venom_sac',
    breakDamageType: 'ice_piercing',
    name: '双鲵硫毒囊',
    nameEn: 'Twinsalamander Brimstone Venom-Sac',
    lore: '黄紫双腔皮囊分别储有硫火油与腐蚀毒浆，嵌于长戟分叉刃根可在挥砍时激起灼毒火花。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.028,
    gridDims: [25, 22, 21],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.182, y: 0, z: -0.126 }), max: Object.freeze({ x: 0.182, y: 0.504, z: 0.126 }) }),
    declaredPrimitives: 60,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'volcanic_magma_rift', 'brimstone_twinsalamander', 'venom_sac'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 10, 5.6, 4.2);
      g.ellipsoid(mx - 3, 7, 10, 3.2, 3.9, 3.4, (_x, y) => (y > 9 ? 0xfef9c3 : 0xfacc15), CH_HARD);
      g.ellipsoid(mx + 3, 7, 10, 3.2, 3.9, 3.4, (_x, y) => (y > 9 ? 0xf0abfc : 0xa855f7), CH_HARD);
      g.spine(
        [
          { x: mx - 3, y: 10, z: 10, rx: 1.05, ry: 1.05, rz: 1.05 },
          { x: mx,     y: 16, z: 10, rx: 1.3,  ry: 1.3,  rz: 1.3 },
          { x: mx + 3, y: 10, z: 10, rx: 1.05, ry: 1.05, rz: 1.05 },
        ],
        { ch: CH_BASE, stepsPerSeg: 6, colorFn: (_x, y) => (y >= 15 ? 0x581c87 : 0xf97316) }
      );
    },
  }),

  // =========================================================================
  // 5. 幽暗地底家族 (3 Breakable Trophy Parts)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_part_crystalcluster_blinddrake',
    apexFamilySlug: 'crystalcluster_blinddrake',
    partSlot: 'horn',
    breakDamageType: 'bludgeoning_sonic',
    name: '盲龙共鸣晶',
    nameEn: 'Blinddrake Resonance Crystal-Cluster',
    lore: '通透紫青晶簇受声波叩击会持续嗡鸣导魔，切片缀入麂皮长袍肩领可大幅稳固吟唱法阵。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.028,
    gridDims: [25, 30, 25],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.21, y: 0, z: -0.126 }), max: Object.freeze({ x: 0.21, y: 0.784, z: 0.126 }) }),
    declaredPrimitives: 62,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'subterranean_gloom_cavern', 'crystalcluster_blinddrake', 'horn'],
    sculpt(g) {
      const mx = g.midX;
      const mz = Math.floor(g.dimZ / 2);
      sculptGuildTrophyCradle(g, mx, mz, 4.8, 4.8);
      g.ellipsoid(mx, 4, mz, 4.0, 2.0, 4.0, 0xe2e8f0, CH_BASE);
      g.spine(
        [
          { x: mx, y: 5,  z: mz, rx: 1.8, ry: 1.8, rz: 1.8 },
          { x: mx, y: 17, z: mz, rx: 1.3, ry: 1.3, rz: 1.3 },
          { x: mx, y: 27, z: mz, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 9, colorFn: (_x, y) => (y > 20 ? 0xf0abfc : 0xa855f7) }
      );
      g.symSpine(
        [
          { x: mx - 2, y: 5,  z: mz + 1, rx: 1.25, ry: 1.25, rz: 1.25 },
          { x: mx - 7, y: 18, z: mz + 3, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 7, color: 0x38bdf8 }
      );
      g.symSpine(
        [
          { x: mx - 2, y: 5,  z: mz - 1, rx: 1.2, ry: 1.2, rz: 1.2 },
          { x: mx - 6, y: 15, z: mz - 3, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_HARD, stepsPerSeg: 6, color: 0xe879f9 }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_gloomfungus_scythebug',
    apexFamilySlug: 'gloomfungus_scythebug',
    partSlot: 'carapace',
    breakDamageType: 'fire_slashing',
    name: '镰虫锯齿甲',
    nameEn: 'Scythebug Serrated Thorax-Plate',
    lore: '靛紫甲片极轻且边缘排布细密倒刺，内衬干爽菌绒吸震无声，最适合拼合游侠轻捷护腿。',
    category: 'relic',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.028,
    gridDims: [25, 22, 27],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.238, y: 0, z: -0.266 }), max: Object.freeze({ x: 0.238, y: 0.448, z: 0.266 }) }),
    declaredPrimitives: 60,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'subterranean_gloom_cavern', 'gloomfungus_scythebug', 'carapace'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 13, 4.6, 5.4);
      g.spine(
        [
          { x: mx, y: 4, z: 6,  rx: 3.3, ry: 2.2, rz: 2.6 },
          { x: mx, y: 5, z: 13, rx: 4.3, ry: 2.8, rz: 3.2 },
          { x: mx, y: 4, z: 20, rx: 3.1, ry: 2.1, rz: 2.5 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 7,
          colorFn: anatomicalColorFn({
            dorsalHex: 0x4338ca,
            flankHex: 0x312e81,
            bellyHex: 0xe2e8f0,
          }),
        }
      );
      for (const zb of [9, 13, 17]) {
        g.line6(mx - 3, 5, zb, mx - 8, 8, zb - 1, (t) => (t > 0.5 ? 0x22d3ee : 0x6366f1), CH_HARD, true);
      }
      g.spine([{ x: mx, y: 7, z: 13, rx: 0.95 }, { x: mx, y: 13, z: 12, rx: 0.85 }], { ch: CH_BASE, stepsPerSeg: 4, color: 0xe2e8f0 });
      g.ellipsoid(mx, 14, 12, 2.6, 1.4, 2.6, 0xc084fc, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_part_darkmagnet_armorrhino',
    apexFamilySlug: 'darkmagnet_armorrhino',
    partSlot: 'horn',
    breakDamageType: 'thunder_bludgeoning',
    name: '磁犀重铁角',
    nameEn: 'Magnet-Rhino Lodestone Great-Horn',
    lore: '乌黑重角蕴含天然强磁引力，成对架设于弩身前端可借磁轨推力将铁矢加速如雷霆重炮。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.028,
    gridDims: [23, 34, 27],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.154, y: 0, z: -0.21 }), max: Object.freeze({ x: 0.154, y: 0.868, z: 0.21 }) }),
    declaredPrimitives: 60,
    declaredVertices: 3150,
    tags: ['monster_part', 'breakable_part', 'subterranean_gloom_cavern', 'darkmagnet_armorrhino', 'horn'],
    sculpt(g) {
      const mx = g.midX;
      sculptGuildTrophyCradle(g, mx, 10, 4.6, 4.6);
      g.ellipsoid(mx, 4, 10, 3.6, 2.2, 3.8, 0x27272a, CH_BASE);
      g.spine(
        [
          { x: mx, y: 5,  z: 10, rx: 2.6, ry: 2.5, rz: 2.8 },
          { x: mx, y: 13, z: 13, rx: 2.0, ry: 2.0, rz: 2.2 },
          { x: mx, y: 22, z: 17, rx: 1.35, ry: 1.35, rz: 1.5 },
          { x: mx, y: 30, z: 20, rx: 0.88, ry: 0.88, rz: 0.9 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 10,
          colorFn: (x, y) => {
            if (Math.abs(x - mx) <= 1 && y > 8) return 0x38bdf8;
            return y > 21 ? 0xd4d4d8 : 0x18181b;
          },
        }
      );
      g.symSpine(
        [
          { x: mx - 2, y: 7, z: 11, rx: 1.0, ry: 1.0, rz: 1.0 },
          { x: mx - 5, y: 13, z: 13, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        { ch: CH_BASE, stepsPerSeg: 5, color: 0x818cf8 }
      );
    },
  }),
]);
