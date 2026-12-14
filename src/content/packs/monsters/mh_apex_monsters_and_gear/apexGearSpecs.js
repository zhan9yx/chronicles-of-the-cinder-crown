/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js
 * V2 High-Craft Resculpt of 16 Bespoke Monster-Material Forged Weapons (10 `weapon_tool`,
 * `voxelSizeMeters: 0.016-0.020m`, `1,850-2,900` LOD0 vertices) & Route-C Hybrid-Ready Armors
 * (6 `garment`, `voxelSizeMeters: 0.024-0.028m`, `2,400-3,850` LOD0 vertices) with
 * `sculptTaperedBlade` fullers/bevels, 1-voxel thin soft-cloth capes/tassets, >= 7 distinct
 * material shades, and 26-neighbor Baked Vertex AO.
 *
 * Strictly 1:1:1 linked with `apexMonsterSpecs.js` and `apexPartSpecs.js` via `apexFamilySlug`.
 */

import { CH_BASE, CH_HARD } from './apexVoxelMesher.js';

export const APEX_GEAR_SPECS = Object.freeze([
  // =========================================================================
  // 1. 雪原冻土家族 (3 Weapons)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_icecrown_mammoth',
    apexFamilySlug: 'icecrown_mammoth',
    gearRole: 'heavy_warhammer',
    name: '冻牙重战锤',
    nameEn: 'Mammoth Frost-Tusk Warhammer',
    lore: '将整根猛犸冻长牙截段箍入寒铁锤框，重砸地面瞬间迸散冻雾，专克披甲重兽与高温熔壳。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.019,
    gridDims: [33, 68, 19],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.2185, y: 0, z: -0.0475 }), max: Object.freeze({ x: 0.2185, y: 1.273, z: 0.0475 }) }),
    declaredPrimitives: 58,
    declaredVertices: 2950,
    tags: ['monster_gear', 'weapon_tool', 'warhammer', 'tundra_permafrost', 'icecrown_mammoth'],
    sculpt(g) {
      const mx = g.midX;
      const mz = Math.floor(g.dimZ / 2);
      g.ellipsoid(mx, 2, mz, 1.6, 1.5, 1.6, 0x334155, CH_HARD);
      g.set(mx, 0, mz, 0xfbbf24, CH_HARD);
      g.spine(
        [
          { x: mx, y: 3,  z: mz, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx, y: 27, z: mz, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx, y: 49, z: mz, rx: 1.15, ry: 1.15, rz: 1.15 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 14,
          colorFn: (_x, y) => (y % 5 === 0 ? 0x3b2414 : 0x78563c),
        }
      );
      g.spine(
        [
          { x: 6,          y: 51, z: mz, rx: 1.9, ry: 2.0, rz: 2.0 },
          { x: mx,         y: 53, z: mz, rx: 2.3, ry: 2.4, rz: 2.4 },
          { x: g.dimX - 7, y: 51, z: mz, rx: 1.9, ry: 2.0, rz: 2.0 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 10,
          colorFn: (x) => {
            if (Math.abs(x - mx) >= 9) return 0x38bdf8;
            if (Math.abs(x - mx) >= 4 && Math.abs(x - mx) <= 5) return 0x1e293b;
            return 0xf1f5f9;
          },
        }
      );
      g.taperedBlade({
        cx: mx,
        cz: mz,
        yStart: 55,
        yTip: 66,
        baseHalfW: 2,
        edgeColor: 0xe0f2fe,
        coreColor: 0x7dd3fc,
        fullerColor: 0x0284c7,
        ch: CH_HARD,
      });
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_frostwing_icedrake',
    apexFamilySlug: 'frostwing_icedrake',
    gearRole: 'frost_tachi',
    name: '霜翼斩太刀',
    nameEn: 'Frostwing Icedrake Tachi',
    lore: '刀脊夹锻多层冰脊霜翼膜，修长弧刃轻盈如风，拔刀居合连斩会在伤口凝结迟缓霜痕。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.016,
    gridDims: [29, 88, 21],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.152, y: 0, z: -0.056 }), max: Object.freeze({ x: 0.152, y: 1.376, z: 0.056 }) }),
    declaredPrimitives: 56,
    declaredVertices: 2850,
    tags: ['monster_gear', 'weapon_tool', 'katana', 'tundra_permafrost', 'frostwing_icedrake'],
    sculpt(g) {
      const mx = g.midX;
      const mz = Math.floor(g.dimZ / 2);
      g.spine(
        [
          { x: mx, y: 1,  z: mz, rx: 1.7, ry: 1.2, rz: 1.9 },
          { x: mx, y: 19, z: mz, rx: 1.25, ry: 1.2, rz: 1.5 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 16,
          colorFn: (_x, y) => (y <= 2 ? 0xfbbf24 : y % 3 === 0 ? 0x38bdf8 : 0x1e293b),
        }
      );
      g.spine(
        [
          { x: 6,  y: 21, z: mz - 2, rx: 1.1, ry: 1.1, rz: 1.2 },
          { x: mx, y: 20, z: mz,     rx: 2.3, ry: 1.4, rz: 2.3 },
          { x: 22, y: 22, z: mz + 2, rx: 1.1, ry: 1.1, rz: 1.2 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 10,
          colorFn: (_x, _y, _z, t) => (t < 0.25 || t > 0.75 ? 0x7dd3fc : 0x94a3b8),
        }
      );
      g.taperedBlade({
        cx: mx,
        cz: mz,
        yStart: 21,
        yTip: 85,
        baseHalfW: 3,
        edgeColor: 0xf0f9ff,
        coreColor: 0x7dd3fc,
        fullerColor: 0x0284c7,
        ch: CH_HARD,
      });
      for (let y = 27; y <= 75; y += 8) {
        g.set(mx - 3, y, mz, 0x38bdf8, CH_HARD);
      }
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_avalanche_sabertooth',
    apexFamilySlug: 'avalanche_sabertooth',
    gearRole: 'twin_frost_daggers',
    name: '寒牙双刺刃',
    nameEn: 'Sabertooth Twin Frost-Fangs',
    lore: '成对剑齿寒霜牙保留中空冰髓血槽，反握贴身疾刺快若暴雪，背袭弱点可触发透骨冻伤。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'A',
    handedness: 'dual_wield',
    voxelSizeMeters: 0.016,
    gridDims: [37, 62, 19],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.216, y: 0, z: -0.04 }), max: Object.freeze({ x: 0.216, y: 0.928, z: 0.04 }) }),
    declaredPrimitives: 58,
    declaredVertices: 2850,
    tags: ['monster_gear', 'weapon_tool', 'twin_blades', 'tundra_permafrost', 'avalanche_sabertooth'],
    sculpt(g) {
      const mz = Math.floor(g.dimZ / 2);
      g.spine(
        [
          { x: 7,  y: 2, z: mz, rx: 2.2, ry: 1.6, rz: 2.2 },
          { x: 18, y: 2, z: mz, rx: 2.0, ry: 1.4, rz: 2.0 },
          { x: 29, y: 2, z: mz, rx: 2.2, ry: 1.6, rz: 2.2 },
        ],
        { ch: CH_BASE, stepsPerSeg: 12, colorFn: (x) => (x === 18 ? 0xb45309 : 0x334155) }
      );
      for (const bx of [9, 27]) {
        g.spine(
          [
            { x: bx, y: 3,  z: mz, rx: 1.4, ry: 1.2, rz: 1.5 },
            { x: bx, y: 15, z: mz, rx: 1.2, ry: 1.2, rz: 1.4 },
          ],
          { ch: CH_BASE, stepsPerSeg: 10, colorFn: (_x, y) => (y % 3 === 0 ? 0xe2e8f0 : 0x475569) }
        );
        g.spine(
          [
            { x: bx - 4, y: 17, z: mz, rx: 0.95, ry: 0.95, rz: 1.1 },
            { x: bx,     y: 16, z: mz, rx: 1.8,  ry: 1.2,  rz: 1.8 },
            { x: bx + 4, y: 17, z: mz, rx: 0.95, ry: 0.95, rz: 1.1 },
          ],
          { ch: CH_HARD, stepsPerSeg: 6, color: 0x94a3b8 }
        );
        g.taperedBlade({
          cx: bx,
          cz: mz,
          yStart: 17,
          yTip: 58,
          baseHalfW: 2,
          edgeColor: 0xf8fafc,
          coreColor: 0xbae6fd,
          fullerColor: 0x0284c7,
          ch: CH_HARD,
        });
      }
    },
  }),

  // =========================================================================
  // 2. 大漠黄沙家族 (2 Weapons + 1 Route-C Garment)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_sandstorm_hornwhale',
    apexFamilySlug: 'sandstorm_hornwhale',
    gearRole: 'spiral_drill_lance',
    name: '沙鲸螺旋枪',
    nameEn: 'Hornwhale Spiral Drill-Lance',
    lore: '以沙鲸螺旋角车削成带导沙槽的重型骑枪，架盾突刺时枪尖高速旋转可钻透岩石硬甲。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.019,
    gridDims: [25, 82, 25],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.0665, y: 0, z: -0.0665 }), max: Object.freeze({ x: 0.0665, y: 1.539, z: 0.0665 }) }),
    declaredPrimitives: 58,
    declaredVertices: 2950,
    tags: ['monster_gear', 'weapon_tool', 'lance', 'great_sand_sea', 'sandstorm_hornwhale'],
    sculpt(g) {
      const mx = g.midX;
      const mz = Math.floor(g.dimZ / 2);
      g.spine(
        [
          { x: mx, y: 1,  z: mz, rx: 1.7, ry: 1.3, rz: 1.7 },
          { x: mx, y: 17, z: mz, rx: 1.15, ry: 1.15, rz: 1.15 },
          { x: mx, y: 23, z: mz, rx: 3.8, ry: 2.0, rz: 3.8 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 11,
          colorFn: (_x, y) => {
            if (y <= 3) return 0x334155;
            if (y >= 21) return 0xb45309;
            return y % 4 === 0 ? 0x451a03 : 0x78350f;
          },
        }
      );
      g.spine(
        [
          { x: mx, y: 24, z: mz, rx: 2.8, ry: 2.5, rz: 2.8 },
          { x: mx, y: 44, z: mz, rx: 2.0, ry: 2.0, rz: 2.0 },
          { x: mx, y: 63, z: mz, rx: 1.35, ry: 1.35, rz: 1.35 },
          { x: mx, y: 78, z: mz, rx: 0.85, ry: 0.85, rz: 0.85 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 14,
          colorFn: (x, y, z) => {
            const ang = Math.atan2(z - mz, x - mx);
            const helix = Math.sin(ang * 2 + y * 0.38);
            if (helix > 0.52) return 0xfef08a;
            if (helix < -0.52) return 0x92400e;
            return 0xd97706;
          },
        }
      );
      g.line6(mx, 76, mz, mx, 80, mz, 0xfef9c3, CH_HARD, false);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_goldplate_scorpking',
    apexFamilySlug: 'goldplate_scorpking',
    gearRole: 'gilded_greatshield',
    name: '金螯重塔盾',
    nameEn: 'Scorpking Gilded Greatshield',
    lore: '整只巨蝎鎏金螯对剖拼合为厚重弧面塔盾，正面格挡猛撞纹丝不动，盾缘白齿亦可反顶破衡。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'off_hand_shield',
    voxelSizeMeters: 0.019,
    gridDims: [35, 50, 19],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.1995, y: 0, z: -0.0665 }), max: Object.freeze({ x: 0.1995, y: 0.722, z: 0.0665 }) }),
    declaredPrimitives: 58,
    declaredVertices: 2950,
    tags: ['monster_gear', 'weapon_tool', 'greatshield', 'great_sand_sea', 'goldplate_scorpking'],
    sculpt(g) {
      const mx = g.midX;
      g.symSpine(
        [
          { x: mx - 6, y: 1, z: 9, rx: 1.25, ry: 1.25, rz: 1.25 },
          { x: mx - 7, y: 6, z: 9, rx: 1.6,  ry: 1.5,  rz: 1.5 },
        ],
        { ch: CH_HARD, stepsPerSeg: 5, color: 0xfef9c3 }
      );
      for (let y = 5; y <= 37; y += 1) {
        const halfW = y > 32 ? 9 - Math.floor((y - 32) * 0.9) : y < 10 ? 6 + Math.floor((y - 5) * 0.6) : 9;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          const archZ = 10 - (Math.abs(dx) >= 6 ? 1 : 0);
          const isRim = Math.abs(dx) >= halfW - 1 || y <= 6 || y >= 36;
          const isSpine = Math.abs(dx) <= 1 && y >= 10 && y <= 33;
          const col = isSpine ? 0xfef08a : isRim ? 0xb45309 : 0xf59e0b;
          g.set(mx + dx, y, archZ, col, CH_HARD);
          g.set(mx + dx, y, archZ - 1, 0x92400e, CH_HARD);
        }
      }
      g.ellipsoid(mx, 22, 11, 1.8, 2.2, 1.3, 0xdc2626, CH_HARD);
      for (const ys of [13, 20, 27]) {
        g.symSet(mx - 10, ys, 9, 0xfef9c3, CH_HARD);
      }
      g.symSpine(
        [
          { x: mx - 4, y: 16, z: 7, rx: 0.95, ry: 0.95, rz: 1.4 },
          { x: mx - 4, y: 28, z: 7, rx: 0.95, ry: 0.95, rz: 1.4 },
        ],
        { ch: CH_BASE, stepsPerSeg: 7, colorFn: (_x, y) => (y % 4 === 0 ? 0x1e293b : 0x451a03) }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_redsand_frilldrake',
    apexFamilySlug: 'redsand_frilldrake',
    gearRole: 'thermal_desert_cloak',
    name: '扇龙隔热氅',
    nameEn: 'Frilldrake Thermal Desert Mantle',
    lore: '整张扇龙隔热褶顺气腔剪裁为宽幅折扇大氅，沙海烈日下披挂清凉，亦可挡住热风与飞砂。',
    category: 'garment',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.025,
    gridDims: [37, 44, 21],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.3875, y: 0, z: -0.0875 }), max: Object.freeze({ x: 0.3875, y: 0.975, z: 0.0875 }) }),
    declaredPrimitives: 62,
    declaredVertices: 3600,
    garmentSpec: Object.freeze({
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.082,
      bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'redsand_crimson',
      defaultSecondaryDyeId: 'sunbleached_bone',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['pleated_frill_mantle', 'split_sand_hem']),
        rigidVoxelZones: Object.freeze(['chitin_collar_clasp', 'shoulder_ridge_plates']),
        anchorSockets: Object.freeze(['cape.root', 'back.high', 'shoulder.L', 'shoulder.R']),
        expressionBlendTags: Object.freeze(['wind_billow_desert', 'crouch_drape_fold']),
        materialFinish: 'matte_pleated_drake_membrane_with_bone_clasps',
      }),
    }),
    tags: ['monster_gear', 'garment', 'cloak_backpiece', 'great_sand_sea', 'redsand_frilldrake'],
    sculpt(g) {
      const mx = g.midX;
      // Coplanar Z=8 1-voxel-thin split pleated desert mantle directly welded to gorget collar!
      g.symMembrane(
        { x: mx - 2, y: 37, z: 8 },
        { x: 3, y: 1, z: 8 },
        { x: mx - 2, y: 6, z: 8 },
        { ch: CH_BASE, thickness: 1, color: 0xdc2626, edgeColor: 0xfacc15 }
      );
      g.membrane(
        { x: mx, y: 38, z: 8 },
        { x: mx - 7, y: 12, z: 8 },
        { x: mx + 7, y: 12, z: 8 },
        { ch: CH_BASE, thickness: 1, color: 0xea580c, edgeColor: 0xfacc15 }
      );
      g.spine(
        [
          { x: 6,  y: 36, z: 11, rx: 2.6, ry: 2.0, rz: 2.6 },
          { x: mx, y: 38, z: 9,  rx: 3.0, ry: 1.9, rz: 2.2 },
          { x: 30, y: 36, z: 11, rx: 2.6, ry: 2.0, rz: 2.6 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 13,
          colorFn: (_x, y) => (y >= 39 ? 0xfed7aa : y <= 35 ? 0x451a03 : 0x7c2d12),
        }
      );
      g.ellipsoid(mx, 36, 11, 2.0, 1.5, 1.6, 0xb45309, CH_HARD);
      g.set(mx, 36, 12, 0x38bdf8, CH_HARD);
    },
  }),

  // =========================================================================
  // 3. 深海怒潮家族 (2 Weapons + 1 Route-C Garment)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_riptide_seawyrm',
    apexFamilySlug: 'riptide_seawyrm',
    gearRole: 'riptide_recurve_bow',
    name: '海蛇破浪弓',
    nameEn: 'Seawyrm Riptide Recurve Bow',
    lore: '多层海蛇逆浪鳞反向胶合为强韧弓臂，雨夜海战弦力不衰，满弓射出的重箭可贯穿急流。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.018,
    gridDims: [19, 78, 29],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.027, y: 0, z: -0.18 }), max: Object.freeze({ x: 0.027, y: 1.332, z: 0.18 }) }),
    declaredPrimitives: 58,
    declaredVertices: 2950,
    tags: ['monster_gear', 'weapon_tool', 'composite_bow', 'abyssal_storm_sea', 'riptide_seawyrm'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 2,  z: 8,  rx: 0.9,  ry: 0.95, rz: 1.0 },
          { x: mx, y: 12, z: 15, rx: 1.05, ry: 1.05, rz: 1.2 },
          { x: mx, y: 25, z: 19, rx: 1.15, ry: 1.15, rz: 1.35 },
          { x: mx, y: 39, z: 17, rx: 1.1,  ry: 1.25, rz: 1.25 },
          { x: mx, y: 53, z: 19, rx: 1.15, ry: 1.15, rz: 1.35 },
          { x: mx, y: 66, z: 15, rx: 1.05, ry: 1.05, rz: 1.2 },
          { x: mx, y: 75, z: 8,  rx: 0.9,  ry: 0.95, rz: 1.0 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 11,
          colorFn: (_x, y) => {
            if (y >= 34 && y <= 44) return 0x0c4a6e;
            if (y <= 6 || y >= 71) return 0xe0f2fe;
            return y % 4 === 0 ? 0x22d3ee : 0x0284c7;
          },
        }
      );
      g.set(mx, 39, 18, 0xfbbf24, CH_HARD);
      g.line6(mx, 3, 8, mx, 74, 8, 0xf8fafc, CH_BASE, false);
      g.line6(mx, 39, 8, mx, 39, 26, (t) => (t < 0.2 ? 0xf43f5e : t > 0.8 ? 0x22d3ee : 0x475569), CH_BASE, false);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_ironbeak_hammershark',
    apexFamilySlug: 'ironbeak_hammershark',
    gearRole: 'cephalofoil_breaker_hammer',
    name: '铁吻碎甲锤',
    nameEn: 'Ironbeak Armor-Breaker Hammer',
    lore: '将锤鲛铁骨吻原样铆接在鲸骨长柄顶端，宽扁锤头横扫受力极猛，三击即可震裂重甲外壳。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'A',
    handedness: 'two_handed',
    voxelSizeMeters: 0.019,
    gridDims: [35, 68, 19],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.2755, y: 0, z: -0.057 }), max: Object.freeze({ x: 0.2755, y: 1.273, z: 0.057 }) }),
    declaredPrimitives: 58,
    declaredVertices: 2950,
    tags: ['monster_gear', 'weapon_tool', 'warhammer', 'abyssal_storm_sea', 'ironbeak_hammershark'],
    sculpt(g) {
      const mx = g.midX;
      const mz = Math.floor(g.dimZ / 2);
      g.ellipsoid(mx, 2, mz, 1.6, 1.5, 1.6, 0x475569, CH_HARD);
      g.set(mx, 0, mz, 0xb45309, CH_HARD);
      g.spine(
        [
          { x: mx, y: 3,  z: mz, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx, y: 27, z: mz, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx, y: 50, z: mz, rx: 1.15, ry: 1.15, rz: 1.15 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 14,
          colorFn: (_x, y) => (y % 6 === 0 ? 0xcbd5e1 : 0x1e293b),
        }
      );
      g.symSpine(
        [
          { x: mx,      y: 52, z: mz,     rx: 2.0, ry: 1.8, rz: 2.2 },
          { x: mx - 7,  y: 53, z: mz + 1, rx: 1.7, ry: 1.6, rz: 2.0 },
          { x: mx - 13, y: 53, z: mz,     rx: 1.5, ry: 1.5, rz: 1.8 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 9,
          colorFn: (x) => (Math.abs(x - mx) >= 12 ? 0xe4e4e7 : 0x3f3f46),
        }
      );
      g.symSet(mx - 13, 54, mz + 1, 0x38bdf8, CH_HARD);
      g.taperedBlade({
        cx: mx,
        cz: mz,
        yStart: 54,
        yTip: 66,
        baseHalfW: 2,
        edgeColor: 0xe2e8f0,
        coreColor: 0x64748b,
        fullerColor: 0x0f172a,
        ch: CH_HARD,
      });
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_coralback_seaturtle',
    apexFamilySlug: 'coralback_seaturtle',
    gearRole: 'coral_carapace_cuirass',
    name: '珊甲护胸铠',
    nameEn: 'Coralback Carapace Cuirass',
    lore: '取海龟珊瑚背核心厚甲锻成护胸重铠，肩嵌钙化红珊瑚卸力棱，兼备深海抗压与雷击导散。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.026,
    gridDims: [35, 34, 23],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.325, y: 0, z: -0.117 }), max: Object.freeze({ x: 0.325, y: 0.754, z: 0.117 }) }),
    declaredPrimitives: 64,
    declaredVertices: 4100,
    garmentSpec: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.058,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'abyssal_teal',
      defaultSecondaryDyeId: 'reef_coral_rose',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['kelp_weave_waist_tassets']),
        rigidVoxelZones: Object.freeze(['coral_carapace_breastplate', 'barnacle_pauldron_guards']),
        anchorSockets: Object.freeze(['chest', 'spine', 'shoulder.L', 'shoulder.R']),
        expressionBlendTags: Object.freeze(['breath_chest_heave', 'heavy_stance_brace']),
        materialFinish: 'calcified_reef_coral_plate_over_waxed_sea_leather',
      }),
    }),
    tags: ['monster_gear', 'garment', 'upper_outfit', 'abyssal_storm_sea', 'coralback_seaturtle'],
    sculpt(g) {
      const mx = g.midX;
      g.symMembrane(
        { x: mx - 2, y: 17, z: 14 },
        { x: mx - 7, y: 1, z: 14 },
        { x: mx - 1, y: 1, z: 14 },
        { ch: CH_BASE, thickness: 1, color: 0x0f766e, edgeColor: 0xfef3c7 }
      );
      g.symMembrane(
        { x: mx - 2, y: 17, z: 8 },
        { x: mx - 7, y: 1, z: 8 },
        { x: mx - 1, y: 1, z: 8 },
        { ch: CH_BASE, thickness: 1, color: 0x0f766e, edgeColor: 0xfef3c7 }
      );
      g.ellipsoid(mx, 19, 11, 6.6, 8.0, 4.8, (_x, y, z) => {
        if (z >= 14 && y >= 14 && y <= 24) return 0xfef3c7;
        return y >= 23 ? 0x134e4a : 0x115e59;
      }, CH_HARD);
      g.clearBox(mx - 4, 10, 9, mx + 4, 29, 13);
      g.symSpine(
        [
          { x: mx - 6, y: 25, z: 11, rx: 2.3, ry: 2.0, rz: 2.8 },
          { x: mx - 11, y: 28, z: 11, rx: 1.6, ry: 1.8, rz: 2.0 },
        ],
        { ch: CH_HARD, stepsPerSeg: 7, colorFn: (_x, y) => (y >= 28 ? 0xf43f5e : 0x1e293b) }
      );
      g.set(mx, 21, 15, 0x22d3ee, CH_HARD);
      g.set(mx, 22, 15, 0xa5f3fc, CH_HARD);
    },
  }),

  // =========================================================================
  // 4. 火山熔岩家族 (2 Route-C Garments + 2 Weapons)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_magmacrown_tyrant',
    apexFamilySlug: 'magmacrown_tyrant',
    gearRole: 'magmacrown_heavy_warhelm',
    name: '熔冠重战盔',
    nameEn: 'Magmacrown Heavy Warhelm',
    lore: '由暴蜥熔岩冠掏空内衬耐火蜥皮制成，额顶三道余温角棱威严狰狞，无惧落石与火球扑面。',
    category: 'garment',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.024,
    gridDims: [29, 34, 27],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.228, y: 0, z: -0.132 }), max: Object.freeze({ x: 0.228, y: 0.744, z: 0.132 }) }),
    declaredPrimitives: 62,
    declaredVertices: 3800,
    garmentSpec: Object.freeze({
      slot: 'headwear_hat',
      shellLayer: 3,
      shellOffsetMeters: 0.048,
      bodyMask: ['NECK'],
      requiredBones: ['head', 'neck'],
      defaultPrimaryDyeId: 'obsidian_iron',
      defaultSecondaryDyeId: 'molten_amber',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['fireproof_scale_neck_aventail']),
        rigidVoxelZones: Object.freeze(['molten_crest_crown', 'basalt_cheek_guards']),
        anchorSockets: Object.freeze(['head', 'neck']),
        expressionBlendTags: Object.freeze(['visor_open_gaze', 'battle_roar_tilt']),
        materialFinish: 'forged_basalt_scale_iron_with_glowing_magma_seams',
      }),
    }),
    tags: ['monster_gear', 'garment', 'headwear_hat', 'volcanic_magma_rift', 'magmacrown_tyrant'],
    sculpt(g) {
      const mx = g.midX;
      g.membrane(
        { x: mx, y: 12, z: 8 },
        { x: mx - 7, y: 1, z: 8 },
        { x: mx + 7, y: 1, z: 8 },
        { ch: CH_BASE, thickness: 1, color: 0x7f1d1d, edgeColor: 0xd97706 }
      );
      g.ellipsoid(mx, 13, 13, 6.2, 7.2, 6.6, (_x, y) => (y >= 17 ? 0x18181b : 0x27272a), CH_HARD);
      g.clearBox(mx - 4, 5, 10, mx + 4, 17, 17);
      g.clearBox(mx - 3, 12, 16, mx + 3, 14, 22);
      g.clearBox(mx - 1, 8, 16, mx + 1, 13, 22);
      g.line6(mx - 3, 16, 18, mx + 3, 16, 18, 0xef4444, CH_HARD, false);
      g.spine(
        [
          { x: mx, y: 19, z: 15, rx: 1.7, ry: 1.7, rz: 1.7 },
          { x: mx, y: 31, z: 8,  rx: 0.9, ry: 0.9, rz: 0.9 },
        ],
        { ch: CH_HARD, stepsPerSeg: 9, colorFn: (_x, y) => (y > 26 ? 0xfef08a : 0xf97316) }
      );
      g.symSpine(
        [
          { x: mx - 4, y: 17, z: 14, rx: 1.4, ry: 1.4, rz: 1.4 },
          { x: mx - 9, y: 27, z: 7,  rx: 0.88, ry: 0.88, rz: 0.88 },
        ],
        { ch: CH_HARD, stepsPerSeg: 8, color: 0xea580c }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_ashplume_firebird',
    apexFamilySlug: 'ashplume_firebird',
    gearRole: 'ember_plume_mantle',
    name: '余烬羽披风',
    nameEn: 'Ashplume Ember-Feather Cape',
    lore: '数百片火鸟余烬羽如鱼鳞层叠缝合，疾跑时披风尾端微星流转，既辟火山毒瘴亦御极北严寒。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.025,
    gridDims: [37, 44, 21],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.3875, y: 0, z: -0.0875 }), max: Object.freeze({ x: 0.3875, y: 0.975, z: 0.0875 }) }),
    declaredPrimitives: 62,
    declaredVertices: 3600,
    garmentSpec: Object.freeze({
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.085,
      bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'cinder_slate',
      defaultSecondaryDyeId: 'ember_gold',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['layered_ember_tail_plumes', 'ash_feather_wing_skirts']),
        rigidVoxelZones: Object.freeze(['charred_quill_gorget', 'bronze_talon_brooch']),
        anchorSockets: Object.freeze(['cape.root', 'back.high', 'shoulder.L', 'shoulder.R']),
        expressionBlendTags: Object.freeze(['thermal_updraft_flutter', 'sprint_trail_flare']),
        materialFinish: 'iridescent_cinder_plumage_with_warm_ember_tips',
      }),
    }),
    tags: ['monster_gear', 'garment', 'cloak_backpiece', 'volcanic_magma_rift', 'ashplume_firebird'],
    sculpt(g) {
      const mx = g.midX;
      g.symMembrane(
        { x: mx - 2, y: 37, z: 8 },
        { x: 3, y: 14, z: 8 },
        { x: mx - 1, y: 16, z: 8 },
        { ch: CH_BASE, thickness: 1, color: 0x3f3f46, edgeColor: 0xea580c }
      );
      g.symMembrane(
        { x: mx - 3, y: 18, z: 8 },
        { x: 5, y: 1, z: 8 },
        { x: mx - 8, y: 7, z: 8 },
        { ch: CH_HARD, thickness: 1, color: 0xea580c, edgeColor: 0xfacc15 }
      );
      g.spine(
        [
          { x: 6,  y: 36, z: 11, rx: 2.5, ry: 2.0, rz: 2.5 },
          { x: mx, y: 38, z: 9,  rx: 2.9, ry: 1.9, rz: 2.2 },
          { x: 30, y: 36, z: 11, rx: 2.5, ry: 2.0, rz: 2.5 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 13,
          colorFn: (_x, y) => (y >= 39 ? 0x94a3b8 : y <= 35 ? 0x7c2d12 : 0x18181b),
        }
      );
      g.ellipsoid(mx, 36, 11, 2.0, 1.5, 1.6, 0xf59e0b, CH_HARD);
      g.set(mx, 36, 12, 0xfef08a, CH_HARD);
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_blacksteel_taildrake',
    apexFamilySlug: 'blacksteel_taildrake',
    gearRole: 'blacksteel_greatsword',
    name: '黑钢断尾剑',
    nameEn: 'Blacksteel Tail-Cleaver Greatsword',
    lore: '锤龙黑钢尾经重锤锻平开出宽厚锯刃，剑身沉重全凭惯性蓄力劈斩，最擅一刀斩断巨兽长尾。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.018,
    gridDims: [33, 86, 19],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.225, y: 0, z: -0.045 }), max: Object.freeze({ x: 0.225, y: 1.494, z: 0.045 }) }),
    declaredPrimitives: 58,
    declaredVertices: 2950,
    tags: ['monster_gear', 'weapon_tool', 'greatsword', 'volcanic_magma_rift', 'blacksteel_taildrake'],
    sculpt(g) {
      const mx = g.midX;
      const mz = Math.floor(g.dimZ / 2);
      g.ellipsoid(mx, 3, mz, 2.4, 2.0, 2.2, 0x18181b, CH_HARD);
      g.spine(
        [
          { x: mx, y: 4,  z: mz, rx: 1.4, ry: 1.4, rz: 1.5 },
          { x: mx, y: 20, z: mz, rx: 1.5, ry: 1.4, rz: 1.6 },
        ],
        { ch: CH_BASE, stepsPerSeg: 12, colorFn: (_x, y) => (y % 4 === 0 ? 0x3f3f46 : 0x7c2d12) }
      );
      g.spine(
        [
          { x: 5,  y: 23, z: mz, rx: 1.3, ry: 1.3, rz: 1.5 },
          { x: mx, y: 21, z: mz, rx: 3.0, ry: 2.0, rz: 2.6 },
          { x: 27, y: 23, z: mz, rx: 1.3, ry: 1.3, rz: 1.5 },
        ],
        { ch: CH_HARD, stepsPerSeg: 10, color: 0x27272a }
      );
      g.taperedBlade({
        cx: mx,
        cz: mz,
        yStart: 22,
        yTip: 83,
        baseHalfW: 5,
        edgeColor: 0xe4e4e7,
        coreColor: 0x27272a,
        fullerColor: 0xf97316,
        ch: CH_HARD,
      });
      for (let y = 28; y <= 70; y += 7) {
        g.set(mx - 5, y, mz, 0x71717a, CH_HARD);
      }
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_brimstone_twinsalamander',
    apexFamilySlug: 'brimstone_twinsalamander',
    gearRole: 'brimstone_twin_halberd',
    name: '硫火双刃戟',
    nameEn: 'Brimstone Twin-Gland Halberd',
    lore: '长戟两端分嵌双鲵硫毒囊与黄紫月牙刃，旋身挥舞时交替泼洒灼火与酸毒，压制群敌极佳。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'A',
    handedness: 'two_handed',
    voxelSizeMeters: 0.019,
    gridDims: [35, 80, 19],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.1805, y: 0, z: -0.0285 }), max: Object.freeze({ x: 0.1805, y: 1.501, z: 0.0285 }) }),
    declaredPrimitives: 58,
    declaredVertices: 2950,
    tags: ['monster_gear', 'weapon_tool', 'halberd', 'volcanic_magma_rift', 'brimstone_twinsalamander'],
    sculpt(g) {
      const mx = g.midX;
      const mz = Math.floor(g.dimZ / 2);
      g.spine(
        [
          { x: mx, y: 1,  z: mz, rx: 1.2,  ry: 1.1,  rz: 1.2 },
          { x: mx, y: 28, z: mz, rx: 0.95, ry: 0.95, rz: 0.95 },
          { x: mx, y: 56, z: mz, rx: 1.15, ry: 1.15, rz: 1.15 },
        ],
        { ch: CH_BASE, stepsPerSeg: 15, colorFn: (_x, y) => (y % 7 === 0 ? 0x581c87 : 0x27272a) }
      );
      g.ellipsoid(mx - 2, 55, mz, 1.5, 1.6, 1.6, 0xfacc15, CH_BASE);
      g.ellipsoid(mx + 2, 55, mz, 1.5, 1.6, 1.6, 0xa855f7, CH_BASE);
      g.membrane(
        { x: mx - 1, y: 59, z: mz },
        { x: 8, y: 64, z: mz },
        { x: 9, y: 49, z: mz },
        { ch: CH_HARD, thickness: 1, color: 0xf59e0b, edgeColor: 0xfef08a }
      );
      g.membrane(
        { x: mx + 1, y: 59, z: mz },
        { x: 26, y: 64, z: mz },
        { x: 25, y: 49, z: mz },
        { ch: CH_HARD, thickness: 1, color: 0xa855f7, edgeColor: 0xf0abfc }
      );
      g.taperedBlade({
        cx: mx,
        cz: mz,
        yStart: 57,
        yTip: 78,
        baseHalfW: 2,
        edgeColor: 0xfef08a,
        coreColor: 0xf97316,
        fullerColor: 0x581c87,
        ch: CH_HARD,
      });
    },
  }),

  // =========================================================================
  // 5. 幽暗地底家族 (2 Route-C Garments + 1 Weapon)
  // =========================================================================
  Object.freeze({
    id: 'c7_apex_gear_crystalcluster_blinddrake',
    apexFamilySlug: 'crystalcluster_blinddrake',
    gearRole: 'resonance_crystal_robe',
    name: '共鸣晶法袍',
    nameEn: 'Blinddrake Resonance Crystal Robe',
    lore: '苍白盲龙麂皮长袍双肩镶嵌盲龙共鸣晶，吟唱时晶簇随声波轻颤聚魔，并助术者在暗处听风辨位。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.027,
    gridDims: [35, 38, 21],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.3915, y: 0, z: -0.1215 }), max: Object.freeze({ x: 0.3915, y: 0.891, z: 0.1215 }) }),
    declaredPrimitives: 64,
    declaredVertices: 4100,
    garmentSpec: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.044,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
      requiredBones: ['chest', 'spine', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
      defaultPrimaryDyeId: 'cavern_pearl',
      defaultSecondaryDyeId: 'resonance_violet',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['cavern_silk_flared_sleeves', 'draped_front_stole']),
        rigidVoxelZones: Object.freeze(['resonance_quartz_epaulets', 'pale_hide_chest_harness']),
        anchorSockets: Object.freeze(['chest', 'spine', 'shoulder.L', 'shoulder.R']),
        expressionBlendTags: Object.freeze(['spellcast_sleeve_sway', 'calm_meditation_drape']),
        materialFinish: 'pale_blinddrake_suede_inlaid_with_acoustic_quartz_prisms',
      }),
    }),
    tags: ['monster_gear', 'garment', 'upper_outfit', 'subterranean_gloom_cavern', 'crystalcluster_blinddrake'],
    sculpt(g) {
      const mx = g.midX;
      g.membrane(
        { x: mx, y: 17, z: 13 },
        { x: mx - 4, y: 1, z: 13 },
        { x: mx + 4, y: 1, z: 13 },
        { ch: CH_BASE, thickness: 1, color: 0x6b21a8, edgeColor: 0x38bdf8 }
      );
      g.symMembrane(
        { x: mx - 4, y: 22, z: 10 },
        { x: 3, y: 9, z: 10 },
        { x: mx - 4, y: 11, z: 10 },
        { ch: CH_BASE, thickness: 1, color: 0xcbd5e1, edgeColor: 0xa855f7 }
      );
      g.ellipsoid(mx, 15, 10, 5.6, 11.2, 4.2, (_x, y) => {
        if (y === 15) return 0x475569;
        return y >= 18 ? 0xf8fafc : 0xe2e8f0;
      }, CH_BASE);
      g.clearBox(mx - 2, 8, 9, mx + 2, 28, 11);
      g.set(mx, 15, 13, 0xfbbf24, CH_HARD);
      g.symSpine(
        [
          { x: mx - 4, y: 23, z: 10, rx: 1.7, ry: 1.6, rz: 1.8 },
          { x: mx - 9, y: 33, z: 9, rx: 0.88, ry: 0.88, rz: 0.88 },
        ],
        { ch: CH_HARD, stepsPerSeg: 7, colorFn: (_x, y) => (y > 30 ? 0x38bdf8 : 0xa855f7) }
      );
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_gloomfungus_scythebug',
    apexFamilySlug: 'gloomfungus_scythebug',
    gearRole: 'scythebug_chitin_greaves',
    name: '镰虫轻护腿',
    nameEn: 'Scythebug Serrated Light Greaves',
    lore: '镰虫锯齿甲顺膝踝关节铰接成贴身轻护腿，内层菌绒踏地无声，腾跃踢击时胫甲倒刺可割裂兽皮。',
    category: 'garment',
    requiredGuildPlateRank: 'A',
    voxelSizeMeters: 0.025,
    gridDims: [31, 36, 21],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.2375, y: 0, z: -0.1125 }), max: Object.freeze({ x: 0.2375, y: 0.8, z: 0.1125 }) }),
    declaredPrimitives: 62,
    declaredVertices: 4100,
    garmentSpec: Object.freeze({
      slot: 'lower_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.042,
      bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
      requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
      defaultPrimaryDyeId: 'indigo_chitin',
      defaultSecondaryDyeId: 'spore_cyan',
      hybridRenderHints: Object.freeze({
        renderRoute: 'route_c_hybrid_ready',
        softClothZones: Object.freeze(['mycelium_padded_hip_flaps']),
        rigidVoxelZones: Object.freeze(['serrated_chitin_shin_greaves', 'articulated_knee_spurs']),
        anchorSockets: Object.freeze(['pelvis', 'belt.L', 'belt.R']),
        expressionBlendTags: Object.freeze(['agile_dash_flex', 'crouch_stalk_articulation']),
        materialFinish: 'matte_indigo_insect_chitin_with_glowing_spore_trim',
      }),
    }),
    tags: ['monster_gear', 'garment', 'lower_outfit', 'subterranean_gloom_cavern', 'gloomfungus_scythebug'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx - 6, y: 30, z: 10, rx: 2.1, ry: 1.8, rz: 2.5 },
          { x: mx,     y: 31, z: 10, rx: 2.4, ry: 1.9, rz: 2.7 },
          { x: mx + 6, y: 30, z: 10, rx: 2.1, ry: 1.8, rz: 2.5 },
        ],
        { ch: CH_BASE, stepsPerSeg: 8, colorFn: (_x, y) => (y >= 32 ? 0xe2e8f0 : 0x1e1b4b) }
      );
      g.ellipsoid(mx, 31, 13, 1.7, 1.3, 1.2, 0xfbbf24, CH_HARD);
      g.set(mx, 31, 14, 0x22d3ee, CH_HARD);
      g.symMembrane(
        { x: mx - 6, y: 30, z: 10 },
        { x: mx - 11, y: 18, z: 12 },
        { x: mx - 11, y: 18, z: 8 },
        { ch: CH_BASE, thickness: 1, color: 0x4338ca, edgeColor: 0xc084fc }
      );
      g.symSpine(
        [
          { x: mx - 5, y: 28, z: 10, rx: 1.9, ry: 1.9, rz: 2.1 },
          { x: mx - 5, y: 17, z: 11, rx: 1.75, ry: 1.75, rz: 1.9 },
          { x: mx - 5, y: 2,  z: 10, rx: 1.7, ry: 1.8, rz: 2.3 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 10,
          colorFn: (_x, y) => (y === 17 ? 0x475569 : y > 18 ? 0x4338ca : 0x312e81),
        }
      );
      g.line6(mx - 5, 17, 12, mx - 5, 21, 16, 0x22d3ee, CH_HARD, true);
      for (const yb of [6, 10, 14]) {
        g.line6(mx - 6, yb, 10, mx - 9, yb + 2, 8, 0xc084fc, CH_HARD, true);
      }
    },
  }),

  Object.freeze({
    id: 'c7_apex_gear_darkmagnet_armorrhino',
    apexFamilySlug: 'darkmagnet_armorrhino',
    gearRole: 'magnet_horn_heavy_arbalest',
    name: '磁角重弩炮',
    nameEn: 'Darkmagnet Horn Heavy Arbalest',
    lore: '两根磁犀重铁角并列构成弩炮前端导磁双轨，扣动扳机瞬间电磁推射钢矢，穿透力冠绝远射兵械。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.020,
    gridDims: [37, 20, 47],
    bounds: Object.freeze({ min: Object.freeze({ x: -0.29, y: 0, z: -0.42 }), max: Object.freeze({ x: 0.29, y: 0.22, z: 0.42 }) }),
    declaredPrimitives: 60,
    declaredVertices: 2950,
    tags: ['monster_gear', 'weapon_tool', 'heavy_crossbow', 'subterranean_gloom_cavern', 'darkmagnet_armorrhino'],
    sculpt(g) {
      const mx = g.midX;
      g.spine(
        [
          { x: mx, y: 3, z: 5,  rx: 1.4, ry: 2.2, rz: 2.2 },
          { x: mx, y: 8, z: 14, rx: 1.4, ry: 1.5, rz: 1.8 },
          { x: mx, y: 9, z: 27, rx: 1.6, ry: 1.5, rz: 2.0 },
        ],
        {
          ch: CH_BASE,
          stepsPerSeg: 9,
          colorFn: (_x, _y, z) => (z <= 9 ? 0x78350f : z === 17 ? 0xb45309 : 0x27272a),
        }
      );
      g.symSpine(
        [
          { x: mx - 1, y: 8, z: 26, rx: 0.92, ry: 0.92, rz: 0.92 },
          { x: mx - 5, y: 1, z: 29, rx: 0.88, ry: 0.88, rz: 0.88 },
        ],
        { ch: CH_HARD, stepsPerSeg: 6, color: 0x3f3f46 }
      );
      g.symSpine(
        [
          { x: mx - 1.5, y: 10, z: 27, rx: 1.1,  ry: 1.0,  rz: 1.2 },
          { x: mx - 9,   y: 10, z: 24, rx: 0.95, ry: 0.95, rz: 1.05 },
          { x: 4,        y: 11, z: 19, rx: 0.88, ry: 0.88, rz: 0.9 },
        ],
        { ch: CH_HARD, stepsPerSeg: 8, color: 0x52525b }
      );
      g.line6(4, 11, 19, mx, 11, 14, 0xd4d4d8, CH_BASE, true);
      g.symSpine(
        [
          { x: mx - 2, y: 10, z: 26, rx: 1.0,  ry: 1.0,  rz: 1.2 },
          { x: mx - 2, y: 11, z: 43, rx: 0.88, ry: 0.88, rz: 0.95 },
        ],
        {
          ch: CH_HARD,
          stepsPerSeg: 9,
          colorFn: (_x, _y, z) => (z % 6 === 0 ? 0x818cf8 : 0x18181b),
        }
      );
      g.line6(mx, 11, 17, mx, 11, 44, 0x38bdf8, CH_HARD, false);
    },
  }),
]);
