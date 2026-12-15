/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/apexPartSpecs.js
 * V2 High-Craft Resculpt of 16 Breakable Monster Trophy Parts (`c7_apex_part_<apexFamilySlug>`,
 * `category: 'relic'`, `voxelSizeMeters: 0.025-0.032m`, `1,800-3,050` LOD0 vertices with 26-neighbor
 * Baked AO and >= 7 distinct material shades).
 *
 * Strictly 1:1:1 linked with `apexMonsterSpecs.js` and `apexGearSpecs.js` via `apexFamilySlug`.
 */

import {
  CH_BASE,
  CH_HARD,
  anatomicalColorFn,
  dualTonePaint,
  finishV3Trophy,
  sculptTrophyPedestalV3,
  turnAxisY,
} from './apexVoxelMesher.js';
import { grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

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

/* ============================================================================
 * Session 2 Voxel V3 Mastercraft — 16 Apex Monster Breakable Trophy Specimens
 * (`small_props_culinary_relics`, vs in 0.0065m..0.0075m, <= 3 DC, >= 16 tones)
 * ========================================================================== */

function sweepCurve(g, pts, r0, r1, color, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.8, r0 + (r1 - r0) * gt);
      g.ellipsoid(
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

function fillSheet(g, pA, pB, pC, color, mat = 1) {
  const n = Math.max(
    18,
    Math.ceil(
      Math.max(
        Math.hypot(pB[0] - pA[0], pB[1] - pA[1], pB[2] - pA[2]),
        Math.hypot(pC[0] - pA[0], pC[1] - pA[1], pC[2] - pA[2]),
        Math.hypot(pC[0] - pB[0], pC[1] - pB[1], pC[2] - pB[2])
      ) * 1.4
    )
  );
  for (let i = 0; i <= n; i += 1) {
    const u = i / n;
    const q0 = [
      pA[0] + (pB[0] - pA[0]) * u,
      pA[1] + (pB[1] - pA[1]) * u,
      pA[2] + (pB[2] - pA[2]) * u,
    ];
    const q1 = [
      pA[0] + (pC[0] - pA[0]) * u,
      pA[1] + (pC[1] - pA[1]) * u,
      pA[2] + (pC[2] - pA[2]) * u,
    ];
    strand(g, [q0, q1], color, 0.75, mat);
  }
}

export const APEX_PART_V3_BUILDERS = Object.freeze({
  // 1. Icecrown Mammoth — Spiral Ice-Crystal Tusk Crown & Thick Snow-Fur Mount
  c7_apex_part_icecrown_mammoth: {
    vs: 0.007,
    build(id, ctx) {
      const g = grid(72, 108, 86, 0.007);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 24,
        rz: 22,
        baseHex: 0x3b2618,
        padKind: 'fur',
        padHex: 0xdbe7f2,
        trimHex: 0x9fb8cc,
      });
      const fur = dualTonePaint('fur', 0x6b472d, 'fur', 0xe8f3fa, 4);
      const ivory = paint('endgrain', 0xf3eee0);
      const ice = paint('glaze', 0x67d4ff);
      const iron = paint('metal', 0x4b5563);

      // Thick snow-dusted woolly mammoth jaw-socket mount
      g.ellipsoid(cx, 16, cz - 8, 16, 8, 14, fur);
      for (const s of [-1, 1]) {
        sweepCurve(g, [[cx + s * 10, 18, cz - 6], [cx + s * 15, 11, cz + 4]], 3.2, 1.5, fur);
      }
      // Colossal upward-spiraling permafrost ivory tusk + twin iron war-bands + ice-crown crystals
      const tuskPts = [];
      for (let i = 0; i <= 24; i += 1) {
        const t = i / 24;
        const x = cx + Math.sin(t * 2.4) * 11 * t;
        const y = 17 + t * t * 76 + t * 8;
        const z = cz - 8 + Math.sin(t * 1.45) * 34;
        tuskPts.push([x, y, z]);
      }
      sweepCurve(g, tuskPts, 8.2, 1.4, ivory);
      for (const idx of [5, 12]) {
        const [bx, by, bz] = tuskPts[idx];
        g.ellipsoid(bx, by, bz, 7.2 - idx * 0.25, 2.2, 7.2 - idx * 0.25, iron, 'trophy_gleam');
      }
      for (let i = 4; i <= 21; i += 3) {
        const [tx, ty, tz] = tuskPts[i];
        const s = i % 2 ? 1 : -1;
        sweepCurve(
          g,
          [[tx, ty, tz], [tx + s * 7, ty + 9, tz - 4]],
          2.4,
          0.8,
          ice,
          'trophy_gleam'
        );
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 2. Frostwing Icedrake — Translucent Hoarfrost Prism Reverse-Scale Wing-Spine Cluster
  c7_apex_part_frostwing_icedrake: {
    vs: 0.007,
    build(id, ctx) {
      const g = grid(94, 96, 56, 0.007);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 30,
        rz: 17,
        baseHex: 0x263447,
        padHex: 0x1c3d5a,
        trimHex: 0x9ec5e6,
      });
      const bonePaint = paint('ashlar', 0x627894);
      const frostMem = dualTonePaint('feather', 0x4bb7e8, 'glaze', 0xd7f4ff, 3);
      const prism = paint('glaze', 0x9be8ff);

      const hub = [cx - 18, 15, cz];
      g.ellipsoid(hub[0], 14, cz, 9, 6, 8, bonePaint);
      const tips = [
        [cx - 34, 82, cz - 3],
        [cx - 4, 89, cz + 4],
        [cx + 28, 74, cz - 2],
        [cx + 38, 42, cz + 3],
      ];
      for (let i = 0; i < tips.length - 1; i += 1) {
        fillSheet(g, hub, tips[i], tips[i + 1], frostMem);
      }
      fillSheet(g, hub, tips[3], [cx + 22, 13, cz], frostMem);
      for (const tip of tips) {
        sweepCurve(g, [hub, tip], 3.4, 1.1, bonePaint);
      }
      // Jagged frost prism reverse-scale cluster erupting along carpal joint & wing ribs
      for (let k = 0; k < 7; k += 1) {
        const t = k / 6;
        const bx = hub[0] + (tips[1][0] - hub[0]) * t;
        const by = hub[1] + (tips[1][1] - hub[1]) * t;
        sweepCurve(
          g,
          [[bx, by, cz], [bx - 4 + (k % 3) * 3, by + 11, cz + (k % 2 ? 6 : -6)]],
          2.3,
          0.8,
          prism,
          'trophy_gleam'
        );
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 3. Avalanche Sabertooth — Twin Curved Serrated Hoarfrost Canines & White-Tiger Striped Jaw Mount
  c7_apex_part_avalanche_sabertooth: {
    vs: 0.0065,
    build(id, ctx) {
      const g = grid(76, 104, 72, 0.0065);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 25,
        rz: 20,
        baseHex: 0x333c4a,
        padKind: 'fur',
        padHex: 0xe6edf5,
        trimHex: 0xb8c9dc,
      });
      const tigerFur = (x, y, z) =>
        Math.sin(x * 0.35 + y * 0.22) > 0.48
          ? paint('fur', 0x2c3646)(x, y, z)
          : paint('fur', 0xe8eff7)(x, y, z);
      const fang = paint('endgrain', 0xf7fbff);
      const frost = paint('glaze', 0x4cc9ff);

      // Striped white-tiger upper maxilla & fur collar
      g.ellipsoid(cx, 17, cz - 6, 19, 8, 14, tigerFur);
      for (const s of [-1, 1]) {
        const fx = cx + s * 13;
        const pts = [
          [fx, 18, cz - 5],
          [fx + s * 3, 44, cz + 6],
          [fx + s * 2, 72, cz + 15],
          [fx - s * 2, 95, cz + 11],
        ];
        sweepCurve(g, pts, 5.2, 1.1, fang);
        // Inner hoarfrost blood-groove & rear sawtooth serrations
        sweepCurve(
          g,
          pts.map(([px, py, pz]) => [px - s * 1.5, py, pz + 1.5]),
          1.8,
          0.7,
          frost,
          'trophy_gleam'
        );
        for (let k = 0; k < 5; k += 1) {
          const sy = 30 + k * 12;
          const sz = cz + 2 + k * 2.4;
          strand(g, [[fx, sy, sz], [fx, sy + 4, sz - 5]], frost, 1.1, 'trophy_gleam');
        }
        // Secondary carnassial ice-tooth
        sweepCurve(g, [[cx + s * 6, 18, cz - 2], [cx + s * 5, 36, cz + 5]], 2.8, 0.9, fang);
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 4. Sandstorm Hornwhale — Helical Wind-Eroded Sand-Gold Drill-Horn & Baleen Brow Plate
  c7_apex_part_sandstorm_hornwhale: {
    vs: 0.0075,
    build(id, ctx) {
      const g = grid(70, 126, 70, 0.0075);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 23,
        rz: 23,
        baseHex: 0x5c3718,
        padHex: 0x8f4719,
        trimHex: 0xe3ad3b,
      });
      const baleen = dualTonePaint('scale', 0x6e431f, 'timber', 0x9c622b, 3);
      const sandGold = paint('metal', 0xdfa234);
      const hornCore = paint('endgrain', 0xf2d99b);

      // Armored whale-baleen brow shield with ribbed plates
      g.ellipsoid(cx, 15, cz, 18, 6, 18, baleen);
      for (let a = 0; a < 8; a += 1) {
        const ang = (a * Math.PI) / 4;
        strand(
          g,
          [
            [cx + Math.cos(ang) * 8, 17, cz + Math.sin(ang) * 8],
            [cx + Math.cos(ang) * 19, 12, cz + Math.sin(ang) * 19],
          ],
          baleen,
          1.6
        );
      }
      // Towering helical sand-gold drill horn + dual counter-spiraling fluted ridges
      turnAxisY(
        g,
        cx,
        cz,
        [
          [16, 11.5],
          [38, 9.2],
          [68, 6.4],
          [98, 3.5],
          [121, 1.1],
        ],
        hornCore
      );
      for (const phase of [0, Math.PI]) {
        const spiral = [];
        for (let y = 17; y <= 118; y += 3) {
          const t = (y - 17) / 101;
          const rad = 11.2 * (1 - t * 0.86);
          const ang = phase + t * Math.PI * 5.5;
          spiral.push([cx + Math.cos(ang) * rad, y, cz + Math.sin(ang) * rad]);
        }
        sweepCurve(g, spiral, 2.2, 0.8, sandGold, 'trophy_gleam');
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 5. Goldplate Scorpking — Gilded Heavy Great-Chela & Amber Venom-Crystal Tail Hook
  c7_apex_part_goldplate_scorpking: {
    vs: 0.007,
    build(id, ctx) {
      const g = grid(74, 88, 98, 0.007);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 24,
        rz: 30,
        baseHex: 0x4d2d14,
        padHex: 0x6b1d24,
        trimHex: 0xf0b429,
      });
      const goldShell = dualTonePaint('metal', 0xe6a822, 'scale', 0xb86f14, 4);
      const darkChitin = paint('ashlar', 0x542c12);
      const amber = paint('glaze', 0xff6b1a);

      // Bulbous gilded heavy pincer chela (palm + serrated upper & lower crushing jaws)
      sweepCurve(
        g,
        [[cx - 6, 14, cz - 20], [cx - 6, 23, cz - 2], [cx - 5, 25, cz + 12]],
        6.5,
        9.5,
        goldShell
      );
      sweepCurve(
        g,
        [[cx - 5, 29, cz + 10], [cx - 4, 34, cz + 26], [cx - 5, 27, cz + 40]],
        5.0,
        1.3,
        goldShell
      );
      sweepCurve(
        g,
        [[cx - 5, 19, cz + 10], [cx - 4, 16, cz + 25], [cx - 5, 22, cz + 38]],
        4.4,
        1.2,
        darkChitin
      );
      for (const zt of [cz + 18, cz + 24, cz + 30]) {
        g.ellipsoid(cx - 5, 25, zt, 1.6, 2.5, 1.6, 0xfff3c4, 'trophy_gleam');
      }
      // Companion arched scorpion tail-hook with glowing amber venom-crystal stinger
      sweepCurve(
        g,
        [
          [cx + 11, 14, cz - 16],
          [cx + 15, 38, cz - 22],
          [cx + 14, 64, cz - 10],
          [cx + 10, 78, cz + 10],
        ],
        4.6,
        2.4,
        darkChitin
      );
      g.ellipsoid(cx + 10, 77, cz + 13, 4.8, 4.4, 5.8, amber, 'trophy_gleam');
      sweepCurve(
        g,
        [[cx + 10, 76, cz + 17], [cx + 9, 64, cz + 27]],
        2.2,
        0.8,
        amber,
        'trophy_gleam'
      );
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 6. Redsand Frilldrake — Deployed Crimson Fan-Shaped Threat Neck-Frill & Sand Crystals
  c7_apex_part_redsand_frilldrake: {
    vs: 0.007,
    build(id, ctx) {
      const g = grid(104, 92, 54, 0.007);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 30,
        rz: 17,
        baseHex: 0x542615,
        padHex: 0x8c3b16,
        trimHex: 0xe3a83b,
      });
      const boneRib = paint('endgrain', 0xf3d7b0);
      const frillWeb = (x, y, z) => {
        const d = Math.hypot(x - cx, y - 20);
        if (Math.abs(d - 34) < 3.2) return paint('silk', 0xf6c445)(x, y, z);
        return ((Math.floor(d / 4) + (x >> 2)) & 1)
          ? paint('silk', 0xd62828)(x, y, z)
          : paint('scale', 0xf77f00)(x, y, z);
      };
      const sandCrystal = paint('glaze', 0xffbe3b);

      const hub = [cx, 16, cz];
      g.ellipsoid(cx, 15, cz, 12, 6, 8, paint('scale', 0x7c2d12));
      const ribs = [];
      for (let i = 0; i <= 6; i += 1) {
        const ang = Math.PI * (0.1 + (0.8 * i) / 6);
        const len = i === 3 ? 68 : i === 2 || i === 4 ? 64 : 54;
        ribs.push([
          cx - Math.cos(ang) * (len * 0.72),
          18 + Math.sin(ang) * len,
          cz + (i % 2 ? 3 : -3),
        ]);
      }
      for (let i = 0; i < ribs.length - 1; i += 1) {
        fillSheet(g, hub, ribs[i], ribs[i + 1], frillWeb);
      }
      for (const rTip of ribs) {
        sweepCurve(g, [hub, rTip], 2.5, 0.9, boneRib);
      }
      for (const s of [-1, 1]) {
        sweepCurve(
          g,
          [[cx + s * 12, 13, cz + 2], [cx + s * 19, 27, cz + 7]],
          3.0,
          0.9,
          sandCrystal,
          'trophy_gleam'
        );
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 7. Riptide Seawyrm — Azure Vortex Electro-Dorsal Fin Crest & Pearl-Coral Cradle
  c7_apex_part_riptide_seawyrm: {
    vs: 0.0068,
    build(id, ctx) {
      const g = grid(84, 102, 66, 0.0068);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 26,
        rz: 20,
        baseHex: 0x1d354d,
        padHex: 0x134e5e,
        trimHex: 0x7dd3fc,
      });
      const coral = paint('ashlar', 0xe06377);
      const finScale = dualTonePaint('scale', 0x0369a1, 'glaze', 0x22d3ee, 3);
      const spineBone = paint('endgrain', 0xe0f7ff);

      // Living pink-coral & sea-pearl reef cradle
      g.ellipsoid(cx, 15, cz, 18, 6, 12, coral);
      for (const sx of [-13, 13]) {
        g.ellipsoid(cx + sx, 17, cz + 6, 3.6, 3.6, 3.6, 0xfef9eb, 'trophy_gleam');
      }
      const baseHub = [cx - 10, 17, cz];
      const rays = [
        [cx - 28, 66, cz - 3],
        [cx - 8, 92, cz + 3],
        [cx + 16, 84, cz - 2],
        [cx + 30, 52, cz + 3],
        [cx + 18, 17, cz],
      ];
      for (let i = 0; i < rays.length - 1; i += 1) {
        fillSheet(g, baseHub, rays[i], rays[i + 1], finScale);
      }
      for (let i = 0; i < 4; i += 1) {
        sweepCurve(g, [baseHub, rays[i]], 3.0, 1.0, spineBone, 'trophy_gleam');
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 8. Ironbeak Hammershark — Dark-Steel T-Hammer Cephalofoil Rostrum & Serrated Tooth Arch
  c7_apex_part_ironbeak_hammershark: {
    vs: 0.0075,
    build(id, ctx) {
      const g = grid(108, 76, 68, 0.0075);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 26,
        rz: 20,
        baseHex: 0x222933,
        padHex: 0x16324a,
        trimHex: 0x8ea4ba,
      });
      const darkSteel = dualTonePaint('metal', 0x323a46, 'ashlar', 0x526071, 4);
      const boneJaw = paint('endgrain', 0xd8dee6);
      const cyanOrb = paint('glaze', 0x38bdf8);

      // Vertical cranial neck column rising from mount
      sweepCurve(g, [[cx, 12, cz - 2], [cx, 44, cz]], 8.5, 7.0, darkSteel);
      // Wide T-shaped black-iron cephalofoil hammer wings (x = cx - 44 .. cx + 44)
      for (const s of [-1, 1]) {
        sweepCurve(
          g,
          [
            [cx, 48, cz + 1],
            [cx + s * 22, 51, cz + 6],
            [cx + s * 44, 53, cz + 1],
          ],
          7.6,
          5.2,
          darkSteel
        );
        // Leading metallic battering ridge & glowing orbital socket at hammer tip
        sweepCurve(
          g,
          [[cx + s * 6, 50, cz + 8], [cx + s * 41, 53, cz + 6]],
          2.6,
          1.6,
          boneJaw,
          'trophy_gleam'
        );
        g.ellipsoid(cx + s * 45, 53, cz + 2, 3.2, 3.2, 3.8, cyanOrb, 'trophy_gleam');
      }
      // Curved lower shark jaw arch bristling with serrated white teeth
      for (const s of [-1, 1]) {
        sweepCurve(
          g,
          [[cx, 25, cz + 13], [cx + s * 15, 29, cz + 5], [cx + s * 18, 35, cz - 4]],
          3.4,
          2.2,
          boneJaw
        );
      }
      for (let tx = -12; tx <= 12; tx += 4) {
        const tz = cz + 12 - Math.round((tx * tx) / 26);
        strand(g, [[cx + tx, 27, tz], [cx + tx, 34, tz + 2]], 0xf8fafc, 1.0, 'trophy_gleam');
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 9. Coralback Seaturtle — Ancient Carapace Shield Overgrown with Red-White Staghorn Coral
  c7_apex_part_coralback_seaturtle: {
    vs: 0.0075,
    build(id, ctx) {
      const g = grid(84, 92, 86, 0.0075);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 26,
        rz: 26,
        baseHex: 0x3d2b1f,
        padHex: 0x164e52,
        trimHex: 0xd4a34b,
      });
      const shell = dualTonePaint('scale', 0x155e59, 'ashlar', 0x26786f, 5);
      const plastron = paint('endgrain', 0xe8d7b0);
      const redCoral = paint('glaze', 0xf43f5e);
      const whiteCoral = paint('ashlar', 0xfff5eb);
      const cyanCoral = paint('glaze', 0x2dd4bf);

      // Ancient domed hexagonal-scute turtle carapace tilted heroically on cradle
      g.ellipsoid(cx, 22, cz, 28, 12, 30, shell);
      g.ellipsoid(cx, 15, cz, 29, 3.5, 31, plastron);
      for (let ring = -18; ring <= 18; ring += 12) {
        strand(g, [[cx - 22, 28, cz + ring], [cx + 22, 28, cz + ring]], plastron, 1.3);
      }
      // Symbiotic red, ivory-white & turquoise staghorn coral antlers growing from carapace
      const branches = [
        { p: [[cx, 30, cz], [cx, 62, cz - 4], [cx - 10, 84, cz - 8]], c: redCoral },
        { p: [[cx, 62, cz - 4], [cx + 12, 82, cz + 3]], c: redCoral },
        { p: [[cx - 12, 28, cz + 6], [cx - 22, 58, cz + 12], [cx - 16, 74, cz + 18]], c: whiteCoral },
        { p: [[cx + 12, 28, cz + 5], [cx + 23, 56, cz + 10], [cx + 28, 72, cz + 2]], c: whiteCoral },
        { p: [[cx + 4, 29, cz - 12], [cx + 10, 54, cz - 20]], c: cyanCoral },
      ];
      for (const b of branches) {
        sweepCurve(g, b.p, 3.6, 1.3, b.c, 'trophy_gleam');
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 10. Magmacrown Tyrant — Molten-Fissured Obsidian Crown & Sweeping Great-Horns
  c7_apex_part_magmacrown_tyrant: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(88, 94, 78, 0.0072);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 27,
        rz: 23,
        baseHex: 0x261d1d,
        padHex: 0x6e1717,
        trimHex: 0xd97724,
      });
      const obsidian = (x, y, z) =>
        ((x + y + z) % 11 === 0)
          ? paint('glaze', 0xff621a)(x, y, z)
          : paint('ashlar', 0x252329)(x, y, z);
      const magma = dualTonePaint('glaze', 0xff4d00, 'glaze', 0xffe066, 3);

      // Heavy obsidian cranial brow-crest with glowing lava channels
      g.ellipsoid(cx, 19, cz + 4, 22, 9, 15, obsidian);
      // Central sovereign magma horn + twin sweeping lateral obsidian-ember horns
      sweepCurve(
        g,
        [[cx, 23, cz + 6], [cx, 56, cz - 4], [cx, 88, cz - 18]],
        6.5,
        1.3,
        obsidian
      );
      sweepCurve(
        g,
        [[cx, 24, cz + 9], [cx, 56, cz - 1], [cx, 85, cz - 15]],
        2.2,
        0.8,
        magma,
        'trophy_gleam'
      );
      for (const s of [-1, 1]) {
        sweepCurve(
          g,
          [
            [cx + s * 13, 20, cz + 4],
            [cx + s * 28, 46, cz - 5],
            [cx + s * 34, 76, cz - 19],
          ],
          5.4,
          1.2,
          obsidian
        );
        sweepCurve(
          g,
          [[cx + s * 14, 22, cz + 6], [cx + s * 31, 68, cz - 15]],
          1.8,
          0.8,
          magma,
          'trophy_gleam'
        );
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 11. Ashplume Firebird — Ember-to-Gold Gradient Tail-Plume Sheaf & Fire-Jade Core
  c7_apex_part_ashplume_firebird: {
    vs: 0.007,
    build(id, ctx) {
      const g = grid(86, 122, 58, 0.007);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 25,
        rz: 18,
        baseHex: 0x332222,
        padHex: 0x7a1c1c,
        trimHex: 0xf2a93b,
      });
      const fireJade = paint('glaze', 0xff451a);
      const quill = paint('metal', 0xd99b26);
      const plumeGrad = (x, y, z) => {
        if (y > 92) return paint('feather', 0xffe46b)(x, y, z);
        if (y > 58) return paint('feather', 0xf26419)(x, y, z);
        return paint('feather', 0x46424a)(x, y, z);
      };

      // Glowing Fire-Jade core nestled in gilded brazier claws
      g.ellipsoid(cx, 18, cz, 10, 8, 9, fireJade, 'trophy_gleam');
      // Central towering phoenix-like tail plume + twin flanking ember plumes
      const mainQuill = [[cx, 18, cz], [cx, 66, cz + 3], [cx, 115, cz - 4]];
      sweepCurve(g, mainQuill, 2.5, 0.9, quill, 'trophy_gleam');
      for (const s of [-1, 1]) {
        fillSheet(g, [cx, 26, cz], [cx + s * 18, 72, cz + 2], [cx, 114, cz - 4], plumeGrad);
        const sideQuill = [
          [cx + s * 6, 17, cz],
          [cx + s * 24, 56, cz - 2],
          [cx + s * 34, 96, cz - 6],
        ];
        sweepCurve(g, sideQuill, 2.1, 0.8, quill, 'trophy_gleam');
        fillSheet(
          g,
          [cx + s * 6, 22, cz],
          [cx + s * 37, 62, cz - 3],
          [cx + s * 34, 95, cz - 6],
          plumeGrad
        );
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 12. Blacksteel Taildrake — Morningstar-Flanged Blacksteel Heavy Tail-Mace Segment
  c7_apex_part_blacksteel_taildrake: {
    vs: 0.0075,
    build(id, ctx) {
      const g = grid(84, 78, 98, 0.0075);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 25,
        rz: 30,
        baseHex: 0x2b2626,
        padHex: 0x5c2318,
        trimHex: 0xa1a8b3,
      });
      const blacksteel = dualTonePaint('metal', 0x272a30, 'ashlar', 0x464c57, 4);
      const bladeEdge = paint('metal', 0xc9d2de);
      const emberVein = paint('glaze', 0xf97316);

      // Iron cradle supports + severed armored tail-stalk leading into colossal morningstar mace bulb
      sweepCurve(
        g,
        [[cx, 14, cz - 26], [cx, 28, cz - 8], [cx, 36, cz + 12]],
        7.5,
        13.5,
        blacksteel
      );
      g.ellipsoid(cx, 36, cz + 14, 17, 16, 22, blacksteel);
      g.ellipsoid(cx, 37, cz + 14, 7, 17.5, 16, emberVein, 'trophy_gleam');

      // 6 radiating flanged blacksteel morningstar blades & spikes
      for (let i = 0; i < 6; i += 1) {
        const ang = (i * Math.PI) / 3;
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        const p0 = [cx + dx * 12, 36 + dy * 12, cz + 2];
        const p1 = [cx + dx * 29, 36 + dy * 25, cz + 15];
        const p2 = [cx + dx * 12, 36 + dy * 12, cz + 28];
        fillSheet(g, p0, p1, p2, bladeEdge, 'trophy_gleam');
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 13. Brimstone Twinsalamander — Yellow-Green Sulfur Crystal Cluster & Twin Violet-Crimson Venom Horns
  c7_apex_part_brimstone_twinsalamander: {
    vs: 0.0068,
    build(id, ctx) {
      const g = grid(84, 92, 72, 0.0068);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 26,
        rz: 21,
        baseHex: 0x2e2330,
        padHex: 0x4b1d52,
        trimHex: 0xd4b838,
      });
      const sulfur = dualTonePaint('glaze', 0xd9f938, 'ashlar', 0xa3c91c, 3);
      const venomSacL = paint('scale', 0xc99718);
      const venomSacR = paint('scale', 0x9d2880);
      const hornTox = dualTonePaint('glaze', 0xc026d3, 'scale', 0x7e1d5f, 3);

      // Fused twin venom-gland bulbs (brimstone gold left, toxic violet-crimson right)
      g.ellipsoid(cx - 11, 22, cz, 13, 12, 13, venomSacL);
      g.ellipsoid(cx + 11, 22, cz, 13, 12, 13, venomSacR);

      // Twin curving toxic gland-horns rising symmetrically & twisting inward
      for (const s of [-1, 1]) {
        sweepCurve(
          g,
          [
            [cx + s * 12, 28, cz],
            [cx + s * 22, 54, cz + 5],
            [cx + s * 14, 83, cz - 4],
          ],
          5.2,
          1.2,
          hornTox
        );
      }
      // Yellow-green sulfur crystal prism cluster erupting between the twin sacs
      const crystals = [
        [[cx, 20, cz + 2], [cx, 72, cz + 9]],
        [[cx - 4, 20, cz - 2], [cx - 12, 58, cz - 12]],
        [[cx + 4, 20, cz - 2], [cx + 13, 60, cz - 11]],
        [[cx - 3, 18, cz + 6], [cx - 14, 46, cz + 17]],
        [[cx + 3, 18, cz + 6], [cx + 15, 48, cz + 16]],
      ];
      for (const c of crystals) {
        sweepCurve(g, c, 4.0, 1.2, sulfur, 'trophy_gleam');
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 14. Crystalcluster Blinddrake — Subterranean Violet-White Echo-Resonance Faceted Crystal Skull-Plate
  c7_apex_part_crystalcluster_blinddrake: {
    vs: 0.007,
    build(id, ctx) {
      const g = grid(82, 102, 78, 0.007);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 25,
        rz: 23,
        baseHex: 0x272438,
        padHex: 0x3b1f5e,
        trimHex: 0xc2b8e8,
      });
      const skullPlate = dualTonePaint('ashlar', 0xd6d3e6, 'scale', 0x7c749e, 4);
      const violetCrys = paint('glaze', 0xa855f7);
      const whiteCrys = paint('glaze', 0xf3e8ff);
      const cyanCrys = paint('glaze', 0x38bdf8);

      // Blinddrake echo-chamber domed cranium armor plate with acoustic ridges
      g.ellipsoid(cx, 19, cz, 20, 9, 19, skullPlate);
      const spires = [
        { p: [[cx, 22, cz], [cx, 94, cz - 3]], r: 6.2, c: violetCrys },
        { p: [[cx - 7, 21, cz + 4], [cx - 22, 78, cz + 12]], r: 4.8, c: whiteCrys },
        { p: [[cx + 7, 21, cz + 4], [cx + 23, 75, cz + 10]], r: 4.8, c: violetCrys },
        { p: [[cx - 8, 21, cz - 5], [cx - 24, 66, cz - 15]], r: 4.4, c: cyanCrys },
        { p: [[cx + 8, 21, cz - 5], [cx + 25, 69, cz - 14]], r: 4.4, c: whiteCrys },
        { p: [[cx, 20, cz + 8], [cx, 58, cz + 23]], r: 3.8, c: cyanCrys },
      ];
      for (const s of spires) {
        sweepCurve(g, s.p, s.r, 1.3, s.c, 'trophy_gleam');
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 15. Gloomfungus Scythebug — Violet-Black Giant Mantis-Scythe Forelimb Parasitized by Glowing Blue Spore-Fungi
  c7_apex_part_gloomfungus_scythebug: {
    vs: 0.007,
    build(id, ctx) {
      const g = grid(88, 96, 74, 0.007);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 25,
        rz: 21,
        baseHex: 0x241f36,
        padHex: 0x1e3a4c,
        trimHex: 0x818cf8,
      });
      const chitin = dualTonePaint('scale', 0x2e1f5e, 'metal', 0x1a1438, 4);
      const scytheEdge = paint('glaze', 0x6366f1);
      const stalk = paint('endgrain', 0xdbeafe);
      const capGlow = dualTonePaint('glaze', 0x22d3ee, 'silk', 0xa855f7, 3);

      // Heavy serrated insect coxa/femur rising into sweeping curved mantis reaper-blade
      const femur = [[cx - 14, 14, cz - 6], [cx - 22, 46, cz - 2], [cx - 8, 76, cz + 2]];
      const bladeTip = [cx + 32, 34, cz + 8];
      sweepCurve(g, femur, 6.2, 4.5, chitin);
      sweepCurve(g, [[cx - 8, 76, cz + 2], [cx + 14, 62, cz + 6], bladeTip], 4.5, 1.1, chitin);
      fillSheet(g, [cx - 15, 48, cz - 1], [cx - 7, 74, cz + 2], bladeTip, scytheEdge);

      // Serrated inner chitin saw-barbs
      for (let k = 0; k < 5; k += 1) {
        const t = k / 4;
        const bx = -4 + t * 28;
        const by = 60 - t * 22;
        strand(g, [[cx + bx, by, cz + 4], [cx + bx - 5, by - 9, cz + 6]], 0xe0e7ff, 1.1);
      }
      // Parasitic bioluminescent cave mushrooms sprouting from joint & carapace
      const mushrooms = [
        { base: [cx - 18, 34, cz + 2], top: [cx - 26, 54, cz + 10], r: 8.5 },
        { base: [cx - 10, 74, cz + 2], top: [cx - 12, 90, cz - 4], r: 7.2 },
        { base: [cx - 8, 16, cz + 4], top: [cx + 2, 32, cz + 14], r: 6.4 },
      ];
      for (const m of mushrooms) {
        sweepCurve(g, [m.base, m.top], 2.2, 1.5, stalk);
        g.ellipsoid(m.top[0], m.top[1], m.top[2], m.r, 3.4, m.r, capGlow, 'trophy_gleam');
      }
      return finishV3Trophy(id, g, ctx);
    },
  },

  // 16. Darkmagnet Armorrhino — U-Shaped Electromagnetic Heavy Nasal Horn-Armor Adhering Magnetite Shards
  c7_apex_part_darkmagnet_armorrhino: {
    vs: 0.0072,
    build(id, ctx) {
      const g = grid(88, 98, 76, 0.0072);
      const { cx, cz } = sculptTrophyPedestalV3(g, {
        rx: 27,
        rz: 22,
        baseHex: 0x232730,
        padHex: 0x28324e,
        trimHex: 0x7c93c9,
      });
      const lodestone = dualTonePaint('metal', 0x232733, 'ashlar', 0x454d5e, 4);
      const flux = dualTonePaint('glaze', 0x38bdf8, 'glaze', 0x818cf8, 2);
      const oreShard = paint('ashlar', 0x6b7280);

      // Massive armored rhino nasal brow-bridge
      g.ellipsoid(cx, 18, cz - 2, 22, 8, 15, lodestone);
      // U-shaped twin electromagnetic lodestone pole-horns + flux coils + adhered magnetite ore chunks
      for (const s of [-1, 1]) {
        const polePts = [
          [cx + s * 15, 20, cz - 2],
          [cx + s * 25, 48, cz + 5],
          [cx + s * 21, 88, cz + 10],
        ];
        sweepCurve(g, polePts, 6.4, 2.4, lodestone);
        // Glowing cyan-indigo magnetic pole cap & flux line
        g.ellipsoid(cx + s * 21, 89, cz + 10, 3.6, 3.2, 3.6, flux, 'trophy_gleam');
        sweepCurve(
          g,
          polePts.map(([px, py, pz]) => [px - s * 2.5, py, pz + 2]),
          1.8,
          1.0,
          flux,
          'trophy_gleam'
        );
        // Adhered jagged magnetite ore fragments bridged directly onto the magnetic pole faces
        for (const oy of [38, 58, 76]) {
          g.box(
            cx + s * 24,
            oy - 3,
            cz + 2,
            cx + s * 31,
            oy + 3,
            cz + 9,
            oreShard
          );
        }
      }
      // Arc of magnetic flux Discharge bridging across the U-gap between the two horn tips
      sweepCurve(
        g,
        [[cx - 19, 82, cz + 10], [cx, 74, cz + 12], [cx + 19, 82, cz + 10]],
        1.6,
        1.6,
        flux,
        'trophy_gleam'
      );
      return finishV3Trophy(id, g, ctx);
    },
  },
});
