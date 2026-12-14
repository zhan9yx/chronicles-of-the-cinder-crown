/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgamePartSpecs.js
 * 16 Rare Part Drops (`c8_end_part_<endgameSpeciesSlug>`, `category: 'relic'`)
 * for Wave 8 Round C8 Agent 8 (`pack_c8_mh_subspecies_and_endgame_gear`, Resculpt Wave R1-05).
 *
 * Resculpt Wave R1-05 upgrades:
 * - Refined `voxelSizeMeters` to `0.024-0.026m` (`0.016m` on #16 dunefish fin).
 * - Sculpted multi-layered hunter trophy cradles, marrow fracture cross-sections,
 *   thin conductive wing/fin membranes, and crystalline prism facets (`1,800-2,950v`).
 */

import {
  CH_BASE,
  CH_HARD,
  shadeColorHex,
} from './endgameVoxelMesher.js';

function sculptRarePartPlinth(g, cfg) {
  const midX = (g.nx - 1) * 0.5;
  const midZ = (g.nz - 1) * 0.5;
  const rx = cfg.rx ?? midX - 2.5;
  const rz = cfg.rz ?? midZ - 2.5;
  const darkBase = cfg.baseHex ?? 0x1e293b;
  const midStone = cfg.midHex ?? shadeColorHex(darkBase, 1.28);
  const rimAccent = cfg.accentHex ?? 0x38bdf8;
  const lashingHex = cfg.ropeHex ?? 0x92400e;

  g.ellipsoid(midX, 1.6, midZ, rx, 2.2, rz, (_ix, iy) =>
    iy === 0 ? darkBase : midStone,
  CH_BASE);

  g.box(
    Math.round(midX - rx * 0.75),
    0,
    Math.round(midZ - rz * 0.75),
    Math.round(midX + rx * 0.75),
    1,
    Math.round(midZ + rz * 0.75),
    darkBase,
    CH_BASE
  );

  const cornerColors = [
    shadeColorHex(midStone, 1.24),
    lashingHex,
    shadeColorHex(rimAccent, 0.88),
    shadeColorHex(darkBase, 0.74),
  ];
  const corners = [[-0.68, -0.62], [0.68, -0.58], [-0.62, 0.66], [0.64, 0.62]];
  for (let i = 0; i < corners.length; i += 1) {
    const [ox, oz] = corners[i];
    g.ellipsoid(midX + ox * rx, 1.8, midZ + oz * rz, 2.2, 1.8, 2.2, cornerColors[i], CH_BASE);
  }
}

function sculptMarrowSection(g, cx, cy, cz, rOuter, axis = 'z', hideHex = 0x334155) {
  const rInt = Math.ceil(rOuter);
  for (let du = -rInt; du <= rInt; du += 1) {
    for (let dv = -rInt; dv <= rInt; dv += 1) {
      const dist = Math.hypot(du, dv);
      if (dist > rOuter) continue;
      let col = hideHex;
      let ch = CH_BASE;
      if (dist <= rOuter * 0.30) {
        col = 0x7f1d1d;
        ch = CH_HARD;
      } else if (dist <= rOuter * 0.58) {
        col = 0xf8fafc;
        ch = CH_HARD;
      } else if (dist <= rOuter * 0.84) {
        col = 0xb91c1c;
        ch = CH_BASE;
      }
      if (axis === 'z') {
        g.set(Math.round(cx + du), Math.round(cy + dv), Math.round(cz), col, ch);
      } else {
        g.set(Math.round(cx + du), Math.round(cy), Math.round(cz + dv), col, ch);
      }
    }
  }
}

export const ENDGAME_PART_SPECS = Object.freeze([
  // 1. storm_azurewyvern — 苍翼蓄电膜
  Object.freeze({
    id: 'c8_end_part_storm_azurewyvern',
    endgameSpeciesSlug: 'storm_azurewyvern',
    partSlot: 'wing_membrane',
    breakCondition: 'sever_charged_wing_with_ice_blade',
    name: '苍翼蓄电膜',
    nameEn: 'Stormwing Capacitor Membrane',
    lore: '深蓝半透翼皮内交织银亮雷脉，离体后仍吸附静电火花，夹锻入宽阔大剑剑腹可令蓄力斩迸发落雷。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.025,
    gridDims: [28, 28, 22],
    exactBounds: { min: { x: -0.2, y: 0, z: -0.1375 }, max: { x: 0.2, y: 0.475, z: 0.1375 } },
    declaredPrimitives: 5,
    declaredVertices: 1980,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'storm_azurewyvern', 'wing_membrane'],
    sculpt(g) {
      sculptRarePartPlinth(g, { rx: 10.5, rz: 7.5, baseHex: 0x0f172a, midHex: 0x172554, accentHex: 0x38bdf8 });

      // Golden wing-finger bone spar fanning a 1-voxel thin azure capacitor wing membrane laced with lightning veins!
      const root = { x: 6.5, y: 4.5, z: 10.5 };
      const apex = { x: 11.5, y: 25.5, z: 10.5 };
      const tipR = { x: 24.5, y: 19.5, z: 11.0 };
      const lowR = { x: 22.5, y: 6.5, z: 10.5 };

      g.sculptThinMembrane(root, apex, lowR, {
        color: 0x1d4ed8,
        edgeColor: 0x38bdf8,
        matKey: CH_HARD,
        thickness: 1,
        steps: 20,
      });
      g.sculptThinMembrane(apex, tipR, lowR, {
        color: 0x0284c7,
        edgeColor: 0x7dd3fc,
        matKey: CH_HARD,
        thickness: 1,
        steps: 18,
      });
      g.sculptSpine(
        [
          { ...root, rx: 2.0, color: 0xd97706 },
          { ...apex, rx: 1.4, color: 0xfacc15 },
          { ...tipR, rx: 0.85, color: 0xfef08a },
        ],
        { channel: CH_HARD, stepsPerSeg: 8 }
      );
      g.sculptSpine(
        [
          { x: 10.5, y: 16.5, z: 10.5, rx: 0.9, color: 0xfef08a },
          { x: 20.5, y: 13.0, z: 11.2, rx: 0.75, color: 0x7dd3fc },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );
    },
  }),

  // 2. rediron_moltencrab — 赤铁巨蟹螯
  Object.freeze({
    id: 'c8_end_part_rediron_moltencrab',
    endgameSpeciesSlug: 'rediron_moltencrab',
    partSlot: 'carapace',
    breakCondition: 'shatter_cooled_chela_hinge_with_blunt_ice',
    name: '赤铁巨蟹螯',
    nameEn: 'Rediron Molten Great-Chela',
    lore: '暗红螯甲凝结致密赤铁矿层，敲击声沉厚如巨钟且火烧不熔，整具剖开铆合便是无惧龙息的重壁盾。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.026,
    gridDims: [24, 24, 32],
    exactBounds: { min: { x: -0.169, y: 0, z: -0.26 }, max: { x: 0.169, y: 0.39, z: 0.26 } },
    declaredPrimitives: 5,
    declaredVertices: 3236,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'rediron_moltencrab', 'carapace'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 8.5, rz: 12.0, baseHex: 0x18181b, midHex: 0x27272a, accentHex: 0xea580c });

      g.sculptSpine(
        [
          { x: midX, y: 6.5, z: 5.5, rx: 4.2, color: 0x450a0a },
          { x: midX, y: 7.0, z: 14.5, rx: 5.5, color: 0x7f1d1d },
          { x: midX, y: 6.2, z: 26.8, rx: 3.0, color: 0xb91c1c },
        ],
        { channel: CH_BASE, stepsPerSeg: 9 }
      );
      sculptMarrowSection(g, midX, 6.5, 4, 3.6, 'z', 0x450a0a);

      // Arched molten-veined upper pincer jaw & white-hot slag crushing teeth
      g.sculptSpine(
        [
          { x: midX, y: 11.5, z: 12.5, rx: 4.2, color: 0x991b1b },
          { x: midX, y: 17.2, z: 19.5, rx: 3.4, color: 0xdc2626 },
          { x: midX, y: 11.8, z: 27.8, rx: 1.8, color: 0xf97316 },
        ],
        { channel: CH_HARD, stepsPerSeg: 9 }
      );
      for (const tz of [16, 19, 22, 25]) {
        g.ellipsoid(midX, 9.4, tz, 1.8, 1.3, 1.1, 0xfef08a, CH_HARD);
        g.ellipsoid(midX, 13.6, tz, 1.5, 1.2, 1.0, 0xfacc15, CH_HARD);
      }
    },
  }),

  // 3. frostbone_archmammoth — 霜骸弯巨牙
  Object.freeze({
    id: 'c8_end_part_frostbone_archmammoth',
    endgameSpeciesSlug: 'frostbone_archmammoth',
    partSlot: 'jaw',
    breakCondition: 'smash_icewall_lodged_tusk_with_fire_hammer',
    name: '霜骸弯巨牙',
    nameEn: 'Frostbone Curved Arch-Tusk',
    lore: '古猛犸钙化冻骨长牙泛着幽蓝冷光，内部髓腔凝成实心冰玉，箍上玄铁砧座即可锻成崩裂冻土的碎地锤。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.026,
    gridDims: [24, 30, 32],
    exactBounds: { min: { x: -0.169, y: 0, z: -0.234 }, max: { x: 0.169, y: 0.546, z: 0.234 } },
    declaredPrimitives: 5,
    declaredVertices: 2700,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'frostbone_archmammoth', 'jaw'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 8.5, rz: 11.5, baseHex: 0x0f172a, midHex: 0x334155, accentHex: 0x7dd3fc });

      // Iron-banded mammoth tusk root (-Z) with frozen jade-blue marrow ring + massive sweeping spiral tusk (+Z)!
      g.sculptSpine(
        [
          { x: midX, y: 6.8, z: 6.5, rx: 4.4, color: 0xcbd5e1 },
          { x: midX - 1.8, y: 9.5, z: 15.0, rx: 3.8, color: 0xf1f5f9 },
          { x: midX + 1.5, y: 18.0, z: 23.5, rx: 2.8, color: 0xf8fafc },
          { x: midX, y: 27.5, z: 26.5, rx: 1.1, color: 0x38bdf8 },
        ],
        { channel: CH_HARD, stepsPerSeg: 10 }
      );
      sculptMarrowSection(g, midX, 6.8, 5, 4.0, 'z', 0x475569);
      // Crystalline ice encrustation along outer tusk curve
      g.sculptSpine(
        [
          { x: midX, y: 12.5, z: 19.5, rx: 1.6, color: 0x38bdf8 },
          { x: midX + 2.2, y: 22.5, z: 26.2, rx: 0.9, color: 0xe0f2fe },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );
    },
  }),

  // 4. venomfog_plumeserpent — 飞蛇剧毒囊
  Object.freeze({
    id: 'c8_end_part_venomfog_plumeserpent',
    endgameSpeciesSlug: 'venomfog_plumeserpent',
    partSlot: 'venom_sac',
    breakCondition: 'pierce_inflated_throat_sac_during_inhale',
    name: '飞蛇剧毒囊',
    nameEn: 'Plumeserpent Miasma Venom-Sac',
    lore: '翠紫双色毒腺表皮覆满细密绒鳞，挤压即渗出雾化麻痹毒液，连通双曲刃血槽可令每次旋斩散播毒雾。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.024,
    gridDims: [26, 24, 26],
    exactBounds: { min: { x: -0.168, y: 0, z: -0.168 }, max: { x: 0.168, y: 0.384, z: 0.168 } },
    declaredPrimitives: 6,
    declaredVertices: 3008,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'venomfog_plumeserpent', 'venom_sac'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 9.5, rz: 9.5, baseHex: 0x022c22, midHex: 0x064e3b, accentHex: 0x10b981 });

      // Twin emerald-scaled & violet-miasma glandular lobes + plumed side scales & tied excretory duct!
      g.ellipsoid(mid - 4.2, 9.8, mid - 0.5, 4.6, 6.2, 5.2, (_ix, iy) =>
        iy >= 13 ? 0x6ee7b7 : 0x10b981,
      CH_HARD);
      g.ellipsoid(mid + 4.4, 11.0, mid + 0.5, 4.8, 7.0, 5.2, (_ix, iy) =>
        iy >= 15 ? 0xf0abfc : 0x9333ea,
      CH_HARD);
      g.sculptSpine(
        [
          { x: mid - 4.2, y: 15.0, z: mid, rx: 1.4, color: 0x34d399 },
          { x: mid, y: 20.2, z: mid + 1.2, rx: 1.7, color: 0xd946ef },
          { x: mid + 4.4, y: 16.5, z: mid + 0.5, rx: 1.4, color: 0xc084fc },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );
      g.sculptMirroredSpine(
        [
          { x: 4.5, y: 7.5, z: mid, rx: 1.3 },
          { x: 2.2, y: 13.5, z: mid - 2.5, rx: 0.7 },
        ],
        { color: 0x34d399, channel: CH_BASE, stepsPerSeg: 5 }
      );
    },
  }),

  // 5. prismhorn_monocular — 独目折光角
  Object.freeze({
    id: 'c8_end_part_prismhorn_monocular',
    endgameSpeciesSlug: 'prismhorn_monocular',
    partSlot: 'horn',
    breakCondition: 'blunt_strike_overheated_forehead_prism',
    name: '独目折光角',
    nameEn: 'Monocular Refraction Prism-Horn',
    lore: '六棱晶角通体澄澈如紫青琉璃，迎光即在尖端汇聚灼热焦斑，镶于导魔长杖顶端能成倍放大奥术射线。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.025,
    gridDims: [26, 32, 26],
    exactBounds: { min: { x: -0.175, y: 0, z: -0.175 }, max: { x: 0.175, y: 0.55, z: 0.175 } },
    declaredPrimitives: 6,
    declaredVertices: 2432,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'prismhorn_monocular', 'horn'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 9.2, rz: 9.2, baseHex: 0x1e1b4b, midHex: 0x312e81, accentHex: 0x22d3ee });

      // Armored indigo brow crown + central towering cyan refraction crystal spire & flanking violet prism tines!
      g.ellipsoid(mid, 5.5, mid, 5.6, 3.0, 5.6, 0x3730a3, CH_BASE);
      g.ellipsoid(mid, 6.8, mid + 4.8, 2.4, 2.2, 1.6, 0xfacc15, CH_HARD); // remnant golden lens facet

      g.sculptSpine(
        [
          { x: mid, y: 7.0, z: mid, rx: 3.4, color: 0x0891b2 },
          { x: mid, y: 18.5, z: mid + 0.8, rx: 2.4, color: 0x22d3ee },
          { x: mid, y: 29.8, z: mid + 1.5, rx: 0.85, color: 0xcffafe },
        ],
        { channel: CH_HARD, stepsPerSeg: 10 }
      );
      g.sculptMirroredSpine(
        [
          { x: mid - 3.6, y: 6.5, z: mid - 0.5, rx: 2.0, color: 0x6b21a8 },
          { x: mid - 7.8, y: 19.5, z: mid + 0.5, rx: 0.9, color: 0xe879f9 },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );
    },
  }),

  // 6. embermane_flamelion — 炎狮燃火鬃
  Object.freeze({
    id: 'c8_end_part_embermane_flamelion',
    endgameSpeciesSlug: 'embermane_flamelion',
    partSlot: 'mane_pelage',
    breakCondition: 'douse_mane_flames_then_slash_neck_ruff',
    name: '炎狮燃火鬃',
    nameEn: 'Flamelion Burning Mane-Pelage',
    lore: '赤金刚毛根根滚烫挺括且刀剑难断，抖动时洒落余烬微光，编作重胸铠肩领可彻底隔绝烈焰与寒霜。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.025,
    gridDims: [26, 28, 26],
    exactBounds: { min: { x: -0.175, y: 0, z: -0.175 }, max: { x: 0.175, y: 0.475, z: 0.175 } },
    declaredPrimitives: 15,
    declaredVertices: 3196,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'embermane_flamelion', 'mane_pelage'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 9.2, rz: 9.2, baseHex: 0x18181b, midHex: 0x450a0a, accentHex: 0xea580c });

      g.ellipsoid(mid, 5.5, mid, 5.4, 2.8, 5.4, 0x7f1d1d, CH_BASE);
      const plumes = [
        { tx: mid, ty: 26.2, tz: mid, col: 0xfacc15 },
        { tx: mid - 7.0, ty: 22.0, tz: mid + 2.2, col: 0xea580c },
        { tx: mid + 7.0, ty: 22.5, tz: mid - 2.0, col: 0xf97316 },
        { tx: mid - 3.8, ty: 24.0, tz: mid - 5.8, col: 0xf59e0b },
        { tx: mid + 4.0, ty: 23.8, tz: mid + 5.8, col: 0xdc2626 },
        { tx: mid - 8.8, ty: 16.5, tz: mid - 2.2, col: 0x991b1b },
        { tx: mid + 8.8, ty: 17.0, tz: mid + 2.2, col: 0xfacc15 },
      ];
      for (const p of plumes) {
        g.sculptSpine(
          [
            { x: mid, y: 6.8, z: mid, rx: 2.4, color: 0x991b1b },
            { x: (mid + p.tx) * 0.5, y: (6.8 + p.ty) * 0.52, z: (mid + p.tz) * 0.5, rx: 1.7, color: p.col },
            { x: p.tx, y: p.ty, z: p.tz, rx: 0.75, color: 0xfef08a },
          ],
          { channel: CH_HARD, stepsPerSeg: 8 }
        );
      }
    },
  }),

  // 7. silvercrest_galehawk — 银冠破风翎
  Object.freeze({
    id: 'c8_end_part_silvercrest_galehawk',
    endgameSpeciesSlug: 'silvercrest_galehawk',
    partSlot: 'tail_plume',
    breakCondition: 'flash_ground_and_slice_crown_pinions',
    name: '银冠破风翎',
    nameEn: 'Silvercrest Wind-Cleaver Pinion',
    lore: '银白主翎边缘薄锐如剃刀且坚韧不折，顺风挥掠毫无风阻，用作复合弓上下弓翼可令箭矢破空无声。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.024,
    gridDims: [24, 32, 24],
    exactBounds: { min: { x: -0.168, y: 0, z: -0.156 }, max: { x: 0.168, y: 0.528, z: 0.156 } },
    declaredPrimitives: 7,
    declaredVertices: 2520,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'silvercrest_galehawk', 'tail_plume'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 8.5, rz: 8.5, baseHex: 0x1e293b, midHex: 0x334155, accentHex: 0x38bdf8 });

      g.ellipsoid(mid, 4.8, mid, 3.8, 2.4, 3.8, 0x475569, CH_BASE);
      const pinions = [
        { tipX: mid, tipY: 29.8, tipZ: mid + 3.2, vaneX: mid + 5.8, col: 0xe2e8f0, rim: 0x38bdf8 },
        { tipX: mid - 5.5, tipY: 24.5, tipZ: mid - 1.5, vaneX: mid - 9.0, col: 0xcbd5e1, rim: 0xf8fafc },
        { tipX: mid + 5.2, tipY: 23.0, tipZ: mid - 2.5, vaneX: mid + 8.8, col: 0x94a3b8, rim: 0x7dd3fc },
      ];
      for (const f of pinions) {
        g.sculptSpine(
          [
            { x: mid, y: 5.0, z: mid, rx: 1.1, color: 0xf8fafc },
            { x: f.tipX, y: f.tipY, z: f.tipZ, rx: 0.65, color: 0xffffff },
          ],
          { channel: CH_HARD, stepsPerSeg: 10 }
        );
        g.sculptThinMembrane(
          { x: mid, y: 8.5, z: mid },
          { x: f.vaneX, y: (8.5 + f.tipY) * 0.55, z: f.tipZ + 1.5 },
          { x: f.tipX, y: f.tipY, z: f.tipZ },
          { color: f.col, edgeColor: f.rim, matKey: CH_HARD, thickness: 1, steps: 18 }
        );
      }
    },
  }),

  // 8. abyssjaw_lanternwhale — 渊鲸诱光须
  Object.freeze({
    id: 'c8_end_part_abyssjaw_lanternwhale',
    endgameSpeciesSlug: 'abyssjaw_lanternwhale',
    partSlot: 'lure_whisker',
    breakCondition: 'paralyze_lower_jaw_and_sever_chin_barbels',
    name: '渊鲸诱光须',
    nameEn: 'Abyssjaw Bioluminescent Whisker',
    lore: '修长柔韧的深海触须在暗处流转幽蓝冷芒，水浸火烘皆不褪色，抽丝织成披风可在深渊潜行时惑敌视线。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.025,
    gridDims: [26, 30, 24],
    exactBounds: { min: { x: -0.175, y: 0, z: -0.1625 }, max: { x: 0.175, y: 0.525, z: 0.1625 } },
    declaredPrimitives: 7,
    declaredVertices: 2736,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'abyssjaw_lanternwhale', 'lure_whisker'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 9.5, rz: 8.5, baseHex: 0x020617, midHex: 0x0f172a, accentHex: 0x22d3ee });

      // Abyssal mandible skin block with 3 gracefully S-coiled bioluminescent lure barbels & glowing photophore bulbs!
      g.ellipsoid(midX, 5.2, 11.5, 6.2, 2.8, 4.4, 0x1e1b4b, CH_BASE);

      for (const [x0, xMid, xTip, h, col] of [
        [midX - 4.5, midX - 8.2, midX - 3.5, 25.5, 0x0284c7],
        [midX, midX + 2.5, midX - 0.5, 28.0, 0x22d3ee],
        [midX + 4.5, midX + 8.2, midX + 3.8, 24.5, 0x38bdf8],
      ]) {
        g.sculptSpine(
          [
            { x: x0, y: 6.2, z: 11.5, rx: 1.6, color: 0x1e3a8a },
            { x: xMid, y: h * 0.55, z: 13.5, rx: 1.2, color: col },
            { x: xTip, y: h, z: 10.5, rx: 0.8, color: 0xa5f3fc },
          ],
          { channel: CH_HARD, stepsPerSeg: 9 }
        );
        g.ellipsoid(xTip, h, 10.5, 1.8, 2.0, 1.8, 0xe0f2fe, CH_HARD);
      }
    },
  }),

  // 9. jadeplate_pangolord — 翠甲叠鳞片
  Object.freeze({
    id: 'c8_end_part_jadeplate_pangolord',
    endgameSpeciesSlug: 'jadeplate_pangolord',
    partSlot: 'carapace',
    breakCondition: 'heavy_strike_rebounded_dorsal_plates',
    name: '翠甲叠鳞片',
    nameEn: 'Jadeplate Overlapping Emerald-Scale',
    lore: '半透明翡翠硬鳞层层咬合自成卸力斜面，硬度胜过精锻重钢，螺旋叠铆于长枪前端可轻易刺穿重甲。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.025,
    gridDims: [26, 26, 24],
    exactBounds: { min: { x: -0.1875, y: 0, z: -0.1625 }, max: { x: 0.1875, y: 0.45, z: 0.1625 } },
    declaredPrimitives: 7,
    declaredVertices: 2212,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'jadeplate_pangolord', 'carapace'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 9.5, rz: 8.5, baseHex: 0x022c22, midHex: 0x064e3b, accentHex: 0x34d399 });

      for (const [cx, topY, zOff, baseCol, rimCol] of [
        [midX - 5.2, 18.5, 10.5, 0x047857, 0x34d399],
        [midX + 5.2, 18.5, 10.5, 0x047857, 0x34d399],
        [midX, 24.2, 12.8, 0x10b981, 0xa7f3d0],
      ]) {
        g.sculptThinMembrane(
          { x: cx - 4.4, y: 4.5, z: zOff },
          { x: cx + 4.4, y: 4.5, z: zOff },
          { x: cx, y: topY, z: zOff - 2.2 },
          { color: baseCol, edgeColor: rimCol, matKey: CH_HARD, thickness: 2, steps: 16 }
        );
        g.sculptSpine(
          [
            { x: cx, y: 4.8, z: zOff + 0.8, rx: 1.4, color: 0x065f46 },
            { x: cx, y: topY - 1.0, z: zOff - 1.6, rx: 0.75, color: 0xd1fae5 },
          ],
          { channel: CH_HARD, stepsPerSeg: 6 }
        );
      }
    },
  }),

  // 10. thunderhoof_violetstag — 紫鹿引雷角
  Object.freeze({
    id: 'c8_end_part_thunderhoof_violetstag',
    endgameSpeciesSlug: 'thunderhoof_violetstag',
    partSlot: 'horn',
    breakCondition: 'freeze_forehooves_then_shatter_antler_crown',
    name: '紫鹿引雷角',
    nameEn: 'Violetstag Lightning-Rod Antler',
    lore: '紫晶分叉鹿角内部贯通天然金丝雷髓，挥动时自带清越雷鸣，锻打成修长太刀刃身可引落九霄电弧。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.026,
    gridDims: [26, 30, 26],
    exactBounds: { min: { x: -0.182, y: 0, z: -0.182 }, max: { x: 0.182, y: 0.546, z: 0.182 } },
    declaredPrimitives: 9,
    declaredVertices: 2568,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'thunderhoof_violetstag', 'horn'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 9.2, rz: 9.2, baseHex: 0x1e1b4b, midHex: 0x3b0764, accentHex: 0xfacc15 });

      g.ellipsoid(midX - 1.5, 4.6, 12.5, 4.2, 2.4, 4.2, 0x6b21a8, CH_BASE);
      sculptMarrowSection(g, midX - 1.5, 3.2, 12.5, 3.4, 'y', 0x4c1d95);

      g.sculptSpine(
        [
          { x: midX - 1.5, y: 5.5, z: 12.5, rx: 2.4, color: 0x7e22ce },
          { x: midX - 4.2, y: 13.8, z: 14.5, rx: 2.0, color: 0xa855f7 },
          { x: midX - 2.0, y: 21.8, z: 11.5, rx: 1.5, color: 0xc084fc },
          { x: midX + 2.5, y: 28.0, z: 9.0, rx: 0.85, color: 0xfef08a },
        ],
        { channel: CH_HARD, stepsPerSeg: 9 }
      );
      for (const [p0, p1, col] of [
        [{ x: midX - 3.5, y: 11.2, z: 14.0, rx: 1.5 }, { x: midX - 8.8, y: 17.0, z: 19.5, rx: 0.75 }, 0xfacc15],
        [{ x: midX - 3.2, y: 17.0, z: 13.5, rx: 1.4 }, { x: midX + 5.8, y: 23.0, z: 17.5, rx: 0.75 }, 0xe879f9],
        [{ x: midX - 1.5, y: 22.0, z: 11.2, rx: 1.2 }, { x: midX - 7.5, y: 27.0, z: 8.5, rx: 0.7 }, 0xfef08a],
      ]) {
        g.sculptSpine([p0, p1], { color: col, channel: CH_HARD, stepsPerSeg: 7 });
      }
    },
  }),

  // 11. obsidian_magmaape — 熔拳黑曜甲
  Object.freeze({
    id: 'c8_end_part_obsidian_magmaape',
    endgameSpeciesSlug: 'obsidian_magmaape',
    partSlot: 'carapace',
    breakCondition: 'flash_freeze_molten_forearm_then_blunt_shatter',
    name: '熔拳黑曜甲',
    nameEn: 'Magma-Ape Obsidian Knuckle-Plate',
    lore: '拳壳表层黑曜玻璃与暗红熔岩脉交融一体，抗冲击力惊人，裁切拼合为重战衣胸背甲片可硬抗重锤。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.026,
    gridDims: [28, 22, 26],
    exactBounds: { min: { x: -0.195, y: 0, z: -0.182 }, max: { x: 0.195, y: 0.364, z: 0.182 } },
    declaredPrimitives: 9,
    declaredVertices: 2720,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'obsidian_magmaape', 'carapace'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 10.5, rz: 9.5, baseHex: 0x09090b, midHex: 0x27272a, accentHex: 0xf97316 });

      // Heavy curved volcanic obsidian gauntlet shell with 4 spiked knuckle horns & molten orange magma fissures!
      g.ellipsoid(midX, 8.8, 12.5, 8.8, 5.4, 6.2, (_ix, iy, iz) =>
        (iy + iz) % 5 === 0 ? 0xea580c : iy >= 12 ? 0x18181b : 0x09090b,
      CH_HARD);

      for (const kx of [midX - 6.0, midX - 2.0, midX + 2.0, midX + 6.0]) {
        g.sculptSpine(
          [
            { x: kx, y: 11.5, z: 14.5, rx: 1.8, color: 0x18181b },
            { x: kx, y: 19.5, z: 18.5, rx: 0.85, color: 0xfacc15 },
          ],
          { channel: CH_HARD, stepsPerSeg: 6 }
        );
      }
    },
  }),

  // 12. quicksand_goldmantis — 金镰锯齿刃
  Object.freeze({
    id: 'c8_end_part_quicksand_goldmantis',
    endgameSpeciesSlug: 'quicksand_goldmantis',
    partSlot: 'jaw',
    breakCondition: 'sonic_unearth_and_sever_fore_scythe',
    name: '金镰锯齿刃',
    nameEn: 'Goldmantis Serrated Scythe-Blade',
    lore: '灿金几丁质前镰排布百余枚倒钩骨齿，无需淬火便吹毛断发，成对装柄即是撕裂甲缝的金镰双战刃。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.025,
    gridDims: [22, 28, 32],
    exactBounds: { min: { x: -0.1375, y: 0, z: -0.225 }, max: { x: 0.1375, y: 0.475, z: 0.225 } },
    declaredPrimitives: 11,
    declaredVertices: 2096,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'quicksand_goldmantis', 'jaw'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 7.5, rz: 12.0, baseHex: 0x451a03, midHex: 0x78350f, accentHex: 0xfacc15 });

      g.sculptSpine(
        [
          { x: midX, y: 5.2, z: 7.0, rx: 2.8, color: 0x78350f },
          { x: midX, y: 12.5, z: 10.5, rx: 2.4, color: 0xb45309 },
          { x: midX, y: 22.0, z: 16.5, rx: 2.0, color: 0xd97706 },
        ],
        { channel: CH_BASE, stepsPerSeg: 8 }
      );
      g.sculptThinMembrane(
        { x: midX, y: 22.5, z: 16.5 },
        { x: midX, y: 25.5, z: 24.5 },
        { x: midX, y: 10.5, z: 28.5 },
        { color: 0xfacc15, edgeColor: 0xfef9c3, matKey: CH_HARD, thickness: 2, steps: 20 }
      );
      for (const [sy, sz] of [[19, 17], [17, 20], [15, 23], [12, 26]]) {
        g.sculptSpine(
          [
            { x: midX, y: sy + 1.5, z: sz, rx: 1.0 },
            { x: midX, y: sy - 1.2, z: sz - 1.2, rx: 0.6 },
          ],
          { color: 0xfef9c3, channel: CH_HARD, stepsPerSeg: 4 }
        );
      }
    },
  }),

  // 13. rimefeather_nightstrigid — 夜枭无声羽
  Object.freeze({
    id: 'c8_end_part_rimefeather_nightstrigid',
    endgameSpeciesSlug: 'rimefeather_nightstrigid',
    partSlot: 'wing_membrane',
    breakCondition: 'melt_wing_frost_crust_then_slash_coverts',
    name: '夜枭无声羽',
    nameEn: 'Night-Strigid Silent Rime-Plume',
    lore: '灰白霜羽边缘生满吸音细绒，掠过耳畔亦听不见半点风声，缝制潜行大氅可令猎人在雪夜隐没行迹。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.024,
    gridDims: [26, 30, 22],
    exactBounds: { min: { x: -0.18, y: 0, z: -0.132 }, max: { x: 0.18, y: 0.504, z: 0.132 } },
    declaredPrimitives: 7,
    declaredVertices: 2144,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'rimefeather_nightstrigid', 'wing_membrane'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 9.5, rz: 7.5, baseHex: 0x0f172a, midHex: 0x1e293b, accentHex: 0x7dd3fc });

      // Fan of 3 overlapped silent hoarfrost owl wing-covert plumes with ice-blue acoustic fringe!
      g.ellipsoid(midX, 4.8, 10.5, 4.2, 2.4, 3.6, 0x334155, CH_BASE);
      for (const [tx, ty, vx, col, rim] of [
        [midX, 28.0, midX + 5.5, 0xf1f5f9, 0x7dd3fc],
        [midX - 6.0, 23.5, midX - 9.8, 0xcbd5e1, 0xe0f2fe],
        [midX + 6.0, 22.8, midX + 9.8, 0xe2e8f0, 0x38bdf8],
      ]) {
        g.sculptSpine(
          [
            { x: midX, y: 5.0, z: 10.5, rx: 1.1, color: 0x94a3b8 },
            { x: tx, y: ty, z: 11.2, rx: 0.65, color: 0xf8fafc },
          ],
          { channel: CH_HARD, stepsPerSeg: 9 }
        );
        g.sculptThinMembrane(
          { x: midX, y: 7.5, z: 10.5 },
          { x: vx, y: (7.5 + ty) * 0.58, z: 11.5 },
          { x: tx, y: ty, z: 11.2 },
          { color: col, edgeColor: rim, matKey: CH_HARD, thickness: 1, steps: 18 }
        );
      }
    },
  }),

  // 14. starfall_prismdrake — 星陨龙晶核
  Object.freeze({
    id: 'c8_end_part_starfall_prismdrake',
    sculptScale: 0.63,
    endgameSpeciesSlug: 'starfall_prismdrake',
    partSlot: 'core_crystal',
    breakCondition: 'crack_exposed_chest_furnace_after_beam_exhaust',
    name: '星陨龙晶核',
    nameEn: 'Starfall Prismdrake Mana-Core',
    lore: '胸腔剥出的多面星蓝晶核日夜搏动天外魔素，坚不可摧且清心醒神，嵌于重战盔额心可偏转元素吐息。',
    category: 'relic',
    requiredGuildPlateRank: 'SSS',
    voxelSizeMeters: 0.024,
    gridDims: [26, 30, 26],
    exactBounds: { min: { x: -0.144, y: 0, z: -0.144 }, max: { x: 0.144, y: 0.456, z: 0.144 } },
    declaredPrimitives: 15,
    declaredVertices: 3048,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'starfall_prismdrake', 'core_crystal'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 9.5, rz: 9.5, baseHex: 0x0f172a, midHex: 0x1e1b4b, accentHex: 0x818cf8 });

      // 6 dragon-rib meteorite claws cradling a multi-spired starfall prism heart!
      for (let i = 0; i < 6; i += 1) {
        const ang = (i / 6) * Math.PI * 2;
        g.sculptSpine(
          [
            { x: mid + Math.cos(ang) * 4.5, y: 3.5, z: mid + Math.sin(ang) * 4.5, rx: 1.8, color: 0x1e1b4b },
            { x: mid + Math.cos(ang) * 7.5, y: 11.5, z: mid + Math.sin(ang) * 7.5, rx: 1.3, color: 0x312e81 },
            { x: mid + Math.cos(ang) * 5.2, y: 17.5, z: mid + Math.sin(ang) * 5.2, rx: 0.8, color: 0x6366f1 },
          ],
          { channel: CH_BASE, stepsPerSeg: 7 }
        );
      }

      g.sculptSpine(
        [
          { x: mid, y: 7.5, z: mid, rx: 1.6, color: 0x4f46e5 },
          { x: mid, y: 16.5, z: mid, rx: 5.0, color: 0x38bdf8 },
          { x: mid, y: 28.0, z: mid, rx: 0.9, color: 0xf0abfc },
        ],
        { channel: CH_HARD, stepsPerSeg: 9 }
      );
      g.ellipsoid(mid, 16.5, mid, 5.6, 3.4, 5.6, (_ix, iy) =>
        iy >= 18 ? 0xf0abfc : 0xa5f3fc,
      CH_HARD);
    },
  }),

  // 15. blackmire_polyboa — 黑沼再生皮
  Object.freeze({
    id: 'c8_end_part_blackmire_polyboa',
    endgameSpeciesSlug: 'blackmire_polyboa',
    partSlot: 'carapace',
    breakCondition: 'cauterize_severed_neck_stump_with_fire_oil',
    name: '黑沼再生皮',
    nameEn: 'Blackmire Regenerating Hide',
    lore: '乌黑蛇皮富有惊人弹性与自愈胶质，拉扯千次亦不留裂纹，绞合包裹重弩炮弓臂可承受极高弦压张力。',
    category: 'relic',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.025,
    gridDims: [28, 24, 24],
    exactBounds: { min: { x: -0.1875, y: 0, z: -0.1625 }, max: { x: 0.1875, y: 0.425, z: 0.1625 } },
    declaredPrimitives: 10,
    declaredVertices: 2416,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'blackmire_polyboa', 'carapace'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptRarePartPlinth(g, { rx: 10.5, rz: 8.5, baseHex: 0x1c1917, midHex: 0x3f2e21, accentHex: 0x15803d });

      // Twin A-frame tannery timber stretcher posts + taut draped black-emerald regenerating serpent hide pelt!
      g.sculptMirroredSpine(
        [
          { x: 4.5, y: 3.0, z: 9.5, rx: 1.5, color: 0x5c4028 },
          { x: 5.5, y: 21.5, z: 11.5, rx: 1.2, color: 0x78350f },
        ],
        { channel: CH_BASE, stepsPerSeg: 8 }
      );
      g.sculptSpine(
        [
          { x: 4.5, y: 20.5, z: 11.5, rx: 1.2 },
          { x: 22.5, y: 20.5, z: 11.5, rx: 1.2 },
        ],
        { color: 0x78350f, channel: CH_BASE, stepsPerSeg: 8 }
      );

      // Stretched diamond-patterned black-emerald serpent hide sheet + rolled excess coil at bottom
      g.sculptMirroredMembrane(
        { x: midX, y: 20.2, z: 11.5 },
        { x: 6.2, y: 13.0, z: 12.2 },
        { x: midX, y: 5.5, z: 13.5 },
        { color: 0x18181b, edgeColor: 0x22c55e, channel: CH_HARD, thickness: 2, steps: 18 }
      );
      g.sculptSpine(
        [
          { x: 7.5, y: 6.5, z: 14.5, rx: 2.2, color: 0x14532d },
          { x: 19.5, y: 6.5, z: 14.5, rx: 2.2, color: 0x18181b },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );
      g.ellipsoid(midX, 13.5, 12.8, 2.2, 3.6, 1.4, 0xa855f7, CH_HARD);
    },
  }),

  // 16. galewing_dunefish — 沙鳐浮空鳍
  // Note: `id` includes 'fish' -> `voxelSizeMeters: 0.016 <= 0.018`, longest dim `<= 0.64m <= 0.85m`!
  Object.freeze({
    id: 'c8_end_part_galewing_dunefish',
    endgameSpeciesSlug: 'galewing_dunefish',
    partSlot: 'fin_vane',
    breakCondition: 'net_ground_and_slice_outer_pectoral_fin',
    name: '沙鳐浮空鳍',
    nameEn: 'Dunefish Levitation Fin-Vane',
    lore: '薄韧琥珀鳍翼内含微缩气囊阵列，注入风劲即产生轻盈浮力，贴合护腿胫侧可令穿戴者踏沙健步如飞。',
    category: 'relic',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.016,
    gridDims: [30, 26, 22],
    exactBounds: { min: { x: -0.136, y: 0, z: -0.088 }, max: { x: 0.136, y: 0.288, z: 0.088 } },
    declaredPrimitives: 9,
    declaredVertices: 1908,
    declaredDrawCalls: 2,
    tags: ['monster_part', 'rare_drop', 'endgame', 'galewing_dunefish', 'fin_vane'],
    sculpt(g) {
      sculptRarePartPlinth(g, { rx: 11.2, rz: 7.5, baseHex: 0x451a03, midHex: 0x78350f, accentHex: 0x2dd4bf });

      // Swept amber-turquoise levitation pectoral fin vane with ribbed aero-chambers!
      const root = { x: 6.0, y: 4.5, z: 10.5 };
      const topTip = { x: 25.5, y: 23.8, z: 10.5 };
      const trailEdge = { x: 21.5, y: 7.0, z: 11.2 };

      g.sculptThinMembrane(root, topTip, trailEdge, {
        color: 0xf59e0b,
        edgeColor: 0x2dd4bf,
        matKey: CH_HARD,
        thickness: 1,
        steps: 22,
      });
      g.sculptSpine(
        [
          { ...root, rx: 2.2, color: 0xb45309 },
          { x: 15.5, y: 15.0, z: 10.5, rx: 1.5, color: 0xfacc15 },
          { ...topTip, rx: 0.85, color: 0x5eead4 },
        ],
        { channel: CH_HARD, stepsPerSeg: 9 }
      );
      for (const [rx0, ry0, rx1, ry1] of [[10, 8, 17, 7], [13, 12, 20, 11], [16, 16, 23, 15]]) {
        g.sculptSpine(
          [
            { x: rx0, y: ry0, z: 10.5, rx: 0.85 },
            { x: rx1, y: ry1, z: 11.2, rx: 0.65 },
          ],
          { color: 0x5eead4, channel: CH_HARD, stepsPerSeg: 5 }
        );
      }
    },
  }),
]);
