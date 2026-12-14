/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/apexMonsterSpecs.js
 * 16 Apex Hunting Monsters across 5 Extreme Ecological Zones for Wave 7 Round C7 Agent 9
 * (`pack_c7_mh_apex_monsters_and_gear`).
 *
 * Strictly 1:1:1 linked with `apexPartSpecs.js` and `apexGearSpecs.js` via `apexFamilySlug`.
 */

import { CH_BASE, CH_GLOW, CH_HARD } from './apexVoxelMesher.js';

function sculptHeavyQuadrupedChassis(g, cfg) {
  for (const lz of [cfg.hindZ, cfg.foreZ]) {
    g.mirroredBox(cfg.legX, 0, lz, cfg.legX + 1, 1, lz + 2, cfg.footHex, CH_HARD);
    g.mirroredBox(cfg.legX, 2, lz, cfg.legX + 1, cfg.torsoY0, lz + 2, cfg.limbHex, CH_BASE);
  }
  g.box(cfg.legX, cfg.torsoY0, cfg.torsoZ0, g.nx - 1 - cfg.legX, cfg.torsoY1, cfg.torsoZ1, (_ix, iy) => {
    if (iy === cfg.torsoY0) return cfg.bellyHex;
    if (iy === cfg.torsoY1) return cfg.backHex;
    return cfg.hideHex;
  }, CH_BASE);

  const midX = g.nx >> 1;
  g.box(midX - 3, cfg.torsoY1 - 3, cfg.torsoZ1 - 1, midX + 2, cfg.headY1 - 1, cfg.torsoZ1 + 2, cfg.hideHex, CH_BASE);
  g.box(midX - 3, cfg.headY0, cfg.torsoZ1 + 1, midX + 2, cfg.headY1, cfg.torsoZ1 + 5, cfg.backHex, CH_BASE);
  g.mirroredSet(midX - 3, cfg.headY1 - 1, cfg.torsoZ1 + 4, cfg.eyeHex, CH_GLOW);
}

function sculptApexWingedDrakeChassis(g, cfg) {
  const midX = g.nx >> 1;
  // Grounded clawed feet & muscular hindlegs
  g.mirroredBox(midX - 4, 0, 10, midX - 2, 0, 14, cfg.clawHex, CH_HARD);
  g.mirroredBox(midX - 3, 1, 11, midX - 2, 6, 12, cfg.limbHex, CH_BASE);
  g.mirroredBox(midX - 4, 6, 9, midX - 2, 10, 13, cfg.hideHex, CH_BASE);

  // Keeled draconic chest & torso
  g.box(midX - 3, 7, 8, midX + 2, 13, 17, (_ix, iy, iz) => {
    if (iy <= 8 && iz >= 11) return cfg.bellyHex;
    if (iy === 13) return cfg.backHex;
    return cfg.hideHex;
  }, CH_BASE);

  // Neck, horned skull, jaw & glowing eyes
  g.box(midX - 2, 11, 16, midX + 1, 16, 19, cfg.hideHex, CH_BASE);
  g.box(midX - 2, 14, 19, midX + 1, 17, 23, cfg.backHex, CH_BASE);
  g.box(midX - 1, 13, 20, midX, 14, 24, cfg.jawHex, CH_HARD);
  g.mirroredSet(midX - 2, 16, 21, cfg.eyeHex, CH_GLOW);

  // Articulated wing-spar bones & broad wing membranes
  g.steppedChain(
    [
      [midX - 3, 12, 15, 0],
      [midX - 7, 15, 14, 1],
      [1, 17, 10, 0],
    ],
    cfg.sparHex,
    CH_HARD,
    true
  );
  g.mirroredBox(2, 11, 8, midX - 4, 15, 14, cfg.membraneHex, cfg.membraneCh ?? CH_BASE);
  g.mirroredBox(0, 9, 5, 3, 14, 10, cfg.membraneHex, cfg.membraneCh ?? CH_BASE);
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
    voxelSizeMeters: 0.15,
    gridDims: [22, 24, 30],
    declaredPrimitives: 132,
    declaredVertices: 5600,
    weaknessDamageType: 'fire_bludgeoning',
    primaryStratumIndex: 5,
    dietCategory: 'herbivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'tundra_permafrost', 'icecrown_mammoth', 'mammoth'],
    sculpt(g) {
      // Four massive frost-hoofed pillar legs & shaggy woolly skirt
      for (const lz of [6, 16]) {
        g.mirroredBox(4, 0, lz, 6, 2, lz + 3, 0x334155, CH_HARD);
        g.mirroredBox(4, 2, lz, 6, 8, lz + 3, 0x4a3222, CH_BASE);
      }
      g.box(3, 5, 5, 18, 16, 20, (_ix, iy) => (iy <= 7 ? 0x3b2314 : 0x5c3a21), CH_BASE);
      g.box(5, 16, 11, 16, 19, 19, 0x734a2b, CH_BASE);
      // High domed skull + jagged ice-crystal crown spire + trunk (+Z)
      g.box(6, 12, 20, 15, 19, 24, 0x5c3a21, CH_BASE);
      g.box(7, 19, 20, 14, 23, 23, 0x38bdf8, CH_GLOW);
      g.mirroredBox(5, 18, 21, 6, 21, 22, 0xbae6fd, CH_HARD);
      g.mirroredSet(6, 16, 23, 0xfef08a, CH_GLOW);
      g.box(9, 2, 24, 12, 13, 26, 0x4a3222, CH_BASE);
      // Twin colossal frozen ivory tusks sweeping forward and upward
      g.steppedChain(
        [
          [6, 10, 23, 1],
          [3, 7, 26, 1],
          [2, 12, 28, 0],
        ],
        0xe0f2fe,
        CH_HARD,
        true
      );
      g.mirroredBox(2, 12, 28, 3, 14, 29, 0x7dd3fc, CH_GLOW);
      g.box(9, 10, 2, 12, 14, 5, 0x3b2314, CH_BASE);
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
    voxelSizeMeters: 0.14,
    gridDims: [26, 21, 26],
    declaredPrimitives: 136,
    declaredVertices: 5800,
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 5,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'tundra_permafrost', 'frostwing_icedrake', 'icedrake'],
    sculpt(g) {
      sculptApexWingedDrakeChassis(g, {
        clawHex: 0x0f172a,
        limbHex: 0x334155,
        hideHex: 0x475569,
        bellyHex: 0xe2e8f0,
        backHex: 0x1e293b,
        jawHex: 0xcbd5e1,
        sparHex: 0x94a3b8,
        membraneHex: 0x7dd3fc,
        membraneCh: CH_GLOW,
        eyeHex: 0xfef08a,
      });
      // Jagged glacial dorsal ice-ridges, swept frost horns & crystalline tail blade
      g.dorsalSpines(12, 13, 14, 9, 16, 2, 3, 0x38bdf8, 0xe0f2fe, CH_GLOW);
      g.mirroredBox(10, 17, 18, 10, 20, 20, 0xbae6fd, CH_HARD);
      g.steppedChain(
        [
          [12, 8, 8, 1],
          [12, 5, 4, 1],
          [12, 4, 1, 0],
        ],
        0x475569,
        CH_BASE,
        false
      );
      g.box(10, 4, 0, 15, 6, 3, 0x38bdf8, CH_HARD);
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
    voxelSizeMeters: 0.11,
    gridDims: [20, 17, 25],
    declaredPrimitives: 122,
    declaredVertices: 5200,
    weaknessDamageType: 'fire_bludgeoning',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'crepuscular',
    tags: ['monster', 'apex', 'tundra_permafrost', 'avalanche_sabertooth', 'sabertooth'],
    sculpt(g) {
      sculptHeavyQuadrupedChassis(g, {
        legX: 5,
        hindZ: 5,
        foreZ: 15,
        torsoY0: 5,
        torsoY1: 11,
        torsoZ0: 4,
        torsoZ1: 17,
        headY0: 9,
        headY1: 14,
        footHex: 0x1e293b,
        limbHex: 0xcbd5e1,
        hideHex: 0xe2e8f0,
        bellyHex: 0xffffff,
        backHex: 0x64748b,
        eyeHex: 0x38bdf8,
      });
      // Snow-leopard slate rosettes, frost shoulder spikes, snout & twin long icicle saber-fangs!
      g.mirroredBox(4, 10, 13, 5, 14, 16, 0x7dd3fc, CH_HARD);
      g.box(8, 9, 22, 11, 12, 24, 0xf1f5f9, CH_BASE);
      g.mirroredBox(7, 5, 22, 7, 10, 23, 0xe0f2fe, CH_HARD);
      g.mirroredSet(7, 5, 23, 0x38bdf8, CH_GLOW);
      g.mirroredBox(6, 14, 19, 6, 16, 20, 0x475569, CH_BASE);
      g.box(9, 8, 1, 10, 10, 4, 0x94a3b8, CH_BASE);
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
    voxelSizeMeters: 0.16,
    gridDims: [24, 16, 32],
    declaredPrimitives: 128,
    declaredVertices: 5400,
    weaknessDamageType: 'ice_sonic_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'omnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'great_sand_sea', 'sandstorm_hornwhale', 'sand_whale'],
    sculpt(g) {
      // Ventral pleated sand-sled belly & heavy sand-rowing pectoral flippers grounded at y = 0
      g.box(7, 0, 9, 16, 3, 24, 0xfde68a, CH_HARD);
      g.mirroredBox(1, 0, 15, 6, 3, 20, 0x92400e, CH_BASE);
      // Massive armored desert-whale fuselage, dorsal ridge & horizontal fluke tail (-Z)
      g.box(6, 3, 8, 17, 10, 25, 0xb45309, CH_BASE);
      g.dorsalSpines(10, 13, 10, 10, 21, 3, 3, 0x78350f, 0xf59e0b, CH_HARD);
      g.box(9, 3, 3, 14, 7, 8, 0x92400e, CH_BASE);
      g.box(4, 3, 0, 19, 5, 3, 0x78350f, CH_HARD);
      // Blowhole amber sand-vent, broad whale rostrum & towering forward-projecting spiral drill horn (+Z)
      g.box(10, 10, 21, 13, 12, 23, 0xfacc15, CH_GLOW);
      g.mirroredSet(6, 7, 23, 0x38bdf8, CH_GLOW);
      g.steppedChain(
        [
          [11, 7, 25, 2],
          [11, 9, 28, 1],
          [11, 11, 31, 0],
        ],
        0xf59e0b,
        CH_HARD,
        false
      );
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
    voxelSizeMeters: 0.13,
    gridDims: [24, 20, 26],
    declaredPrimitives: 134,
    declaredVertices: 5700,
    weaknessDamageType: 'thunder_bludgeoning',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'apex', 'great_sand_sea', 'goldplate_scorpking', 'scorpion'],
    sculpt(g) {
      // 8 gilded chitin legs grounded at y = 0
      for (const lz of [6, 9, 12, 15]) {
        g.mirroredBox(2, 0, lz, 3, 3, lz, 0x78350f, CH_HARD);
        g.mirroredBox(3, 3, lz, 7, 5, lz, 0xd97706, CH_BASE);
      }
      // Tiered golden-bronze armored mesosoma carapace
      g.box(6, 3, 5, 17, 8, 18, (_ix, _iy, iz) => (iz % 2 === 0 ? 0xf59e0b : 0xb45309), CH_HARD);
      g.mirroredSet(9, 8, 18, 0x38bdf8, CH_GLOW);
      // Colossal twin gilded siege-chela pincers (+Z)
      g.mirroredBox(3, 4, 18, 6, 7, 21, 0xb45309, CH_BASE);
      g.mirroredBox(2, 3, 21, 7, 9, 25, 0xfacc15, CH_HARD);
      g.mirroredBox(5, 5, 25, 6, 7, 25, 0xfef9c3, CH_GLOW);
      // Overhead royal stinger tail
      g.steppedChain(
        [
          [11, 8, 5, 1],
          [11, 14, 2, 1],
          [11, 18, 7, 1],
          [11, 17, 13, 1],
        ],
        0xd97706,
        CH_HARD,
        false
      );
      g.box(10, 14, 13, 13, 16, 15, 0xef4444, CH_GLOW);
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
    voxelSizeMeters: 0.11,
    gridDims: [22, 18, 26],
    declaredPrimitives: 124,
    declaredVertices: 5200,
    weaknessDamageType: 'ice_piercing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'great_sand_sea', 'redsand_frilldrake', 'frill_drake'],
    sculpt(g) {
      sculptHeavyQuadrupedChassis(g, {
        legX: 5,
        hindZ: 6,
        foreZ: 15,
        torsoY0: 4,
        torsoY1: 9,
        torsoZ0: 5,
        torsoZ1: 17,
        headY0: 8,
        headY1: 13,
        footHex: 0x451a03,
        limbHex: 0x9a3412,
        hideHex: 0xc2410c,
        bellyHex: 0xfed7aa,
        backHex: 0x7c2d12,
        eyeHex: 0xfef08a,
      });
      // Wide flared pleated crimson-amber neck frill hood spanning X = 2..19!
      g.mirroredBox(2, 6, 17, 7, 16, 18, (ix, iy) => ((ix + iy) % 2 === 0 ? 0xef4444 : 0xf97316), CH_HARD);
      g.box(7, 13, 17, 14, 17, 18, 0xfacc15, CH_GLOW);
      // Snout & long sand-rudder whip tail
      g.box(9, 8, 22, 12, 11, 24, 0x9a3412, CH_BASE);
      g.box(9, 4, 0, 12, 7, 5, 0x7c2d12, CH_BASE);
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
    voxelSizeMeters: 0.13,
    gridDims: [22, 20, 28],
    declaredPrimitives: 128,
    declaredVertices: 5400,
    weaknessDamageType: 'thunder_slashing',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'mana_tide_cycle',
    tags: ['monster', 'apex', 'abyssal_storm_sea', 'riptide_seawyrm', 'sea_serpent'],
    sculpt(g) {
      // Grounded S-coiled sea-serpent body + ventral wave-plates at y = 0
      g.box(4, 0, 4, 9, 2, 10, 0xe0f2fe, CH_HARD);
      g.box(12, 0, 11, 17, 2, 17, 0xe0f2fe, CH_HARD);
      g.box(8, 0, 17, 13, 3, 22, 0xe0f2fe, CH_HARD);
      g.steppedChain(
        [
          [10, 1, 1, 1],
          [6, 2, 7, 2],
          [14, 2, 14, 2],
          [10, 6, 19, 2],
          [10, 14, 21, 2],
        ],
        0x0369a1,
        CH_BASE,
        false
      );
      // Glowing cyan reverse-tide flank scales, flared sea-fin hood & fanged sea-dragon jaws
      g.mirroredBox(6, 10, 19, 7, 17, 21, 0x22d3ee, CH_GLOW);
      g.box(8, 13, 21, 13, 17, 26, 0x0c4a6e, CH_BASE);
      g.mirroredBox(8, 17, 20, 8, 19, 23, 0x38bdf8, CH_HARD);
      g.mirroredSet(8, 16, 24, 0xfef08a, CH_GLOW);
    },
  }),

  Object.freeze({
    id: 'c7_apex_ironbeak_hammershark',
    apexFamilySlug: 'ironbeak_hammershark',
    habitatZone: 'abyssal_storm_sea',
    threatTier: 'A',
    name: '铁吻锤头鲛',
    nameEn: 'Ironbeak Hammerhead Shark',
    lore: '巡猎深海沉船海峡，压低宽扁铁骨吻贴底疾冲可撞碎船板，引其猛撞礁岩眩晕后集中重击吻端可砸裂铁骨吻。',
    category: 'creature',
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    voxelSizeMeters: 0.13,
    gridDims: [24, 16, 28],
    declaredPrimitives: 122,
    declaredVertices: 5200,
    weaknessDamageType: 'thunder_bludgeoning',
    primaryStratumIndex: 0,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'nocturnal',
    tags: ['monster', 'apex', 'abyssal_storm_sea', 'ironbeak_hammershark', 'hammerhead_shark'],
    sculpt(g) {
      // Ventral keel & heavy pectoral fin props grounded at y = 0
      g.box(9, 0, 10, 14, 2, 21, 0xcbd5e1, CH_BASE);
      g.mirroredBox(2, 0, 14, 8, 2, 18, 0x334155, CH_BASE);
      // Torpedo slate-steel shark body, tall dorsal fin & vertical tail fin (-Z)
      g.box(8, 2, 8, 15, 9, 22, 0x1e293b, CH_BASE);
      g.box(11, 9, 12, 12, 15, 16, 0x475569, CH_HARD);
      g.box(10, 3, 3, 13, 7, 8, 0x1e293b, CH_BASE);
      g.box(11, 1, 0, 12, 12, 3, 0x475569, CH_HARD);
      // Wide T-shaped armored dark-iron cephalofoil hammer-rostrum (+Z, X = 3..20)!
      g.box(3, 5, 22, 20, 8, 26, 0x52525b, CH_HARD);
      g.box(7, 6, 26, 16, 8, 27, 0xd4d4d8, CH_HARD);
      g.mirroredSet(3, 7, 25, 0x38bdf8, CH_GLOW);
      g.box(9, 3, 21, 14, 5, 24, 0xf8fafc, CH_HARD);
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
    voxelSizeMeters: 0.14,
    gridDims: [24, 18, 26],
    declaredPrimitives: 128,
    declaredVertices: 5400,
    weaknessDamageType: 'bludgeoning_thunder',
    primaryStratumIndex: 0,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'abyssal_storm_sea', 'coralback_seaturtle', 'coral_turtle'],
    sculpt(g) {
      // Plastron & massive scaled sea-flippers grounded at y = 0
      g.box(6, 0, 5, 17, 2, 20, 0xfef3c7, CH_BASE);
      g.mirroredBox(0, 0, 13, 5, 2, 19, 0x0f766e, CH_BASE);
      g.mirroredBox(3, 0, 2, 6, 2, 6, 0x0f766e, CH_BASE);
      // Multi-tiered teal-slate carapace crowned with branching pink/orange/cyan living reef coral!
      g.box(4, 2, 4, 19, 7, 21, 0x115e59, CH_HARD);
      g.box(6, 7, 6, 17, 11, 19, 0x134e4a, CH_HARD);
      g.mirroredBox(7, 11, 8, 9, 16, 10, 0xf43f5e, CH_GLOW);
      g.mirroredBox(8, 11, 14, 10, 15, 16, 0xfb923c, CH_GLOW);
      g.box(11, 11, 11, 12, 17, 13, 0x22d3ee, CH_GLOW);
      // Beaked sea-turtle head (+Z)
      g.box(9, 2, 21, 14, 6, 25, 0x0f766e, CH_BASE);
      g.mirroredSet(9, 5, 24, 0xfef08a, CH_GLOW);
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
    voxelSizeMeters: 0.15,
    gridDims: [20, 22, 28],
    declaredPrimitives: 132,
    declaredVertices: 5600,
    weaknessDamageType: 'water_ice_bludgeoning',
    primaryStratumIndex: 6,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'volcanic_magma_rift', 'magmacrown_tyrant', 'theropod'],
    sculpt(g) {
      // Powerful theropod clawed feet & muscular legs grounded at y = 0
      g.mirroredBox(4, 0, 10, 6, 1, 15, 0x18181b, CH_HARD);
      g.mirroredBox(4, 2, 11, 6, 10, 14, 0x7f1d1d, CH_BASE);
      // Heavy horizontal tyrannosaur torso, short clawed forearms & thick counter-balance tail (-Z)
      g.box(5, 9, 8, 14, 15, 19, (_ix, iy) => (iy === 9 ? 0xd97706 : 0x991b1b), CH_BASE);
      g.mirroredBox(5, 8, 18, 5, 10, 20, 0x18181b, CH_HARD);
      g.dorsalSpines(9, 10, 15, 8, 18, 2, 2, 0x18181b, 0xf97316, CH_HARD);
      g.steppedChain(
        [
          [9, 11, 8, 2],
          [9, 10, 4, 1],
          [9, 9, 0, 0],
        ],
        0x7f1d1d,
        CH_BASE,
        false
      );
      // Massive crushing skull (+Z) topped with blazing 3-pronged molten magma crown!
      g.box(6, 13, 18, 13, 18, 26, 0x7f1d1d, CH_BASE);
      g.box(7, 11, 19, 12, 13, 25, 0x450a0a, CH_BASE);
      g.mirroredBox(7, 13, 21, 7, 13, 24, 0xfafaf9, CH_HARD);
      g.mirroredSet(6, 16, 23, 0xfef08a, CH_GLOW);
      g.box(6, 18, 19, 13, 21, 24, 0xf97316, CH_GLOW);
      g.mirroredBox(6, 19, 20, 7, 21, 22, 0xfef08a, CH_GLOW);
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
    voxelSizeMeters: 0.12,
    gridDims: [26, 20, 24],
    declaredPrimitives: 126,
    declaredVertices: 5400,
    weaknessDamageType: 'water_piercing',
    primaryStratumIndex: 6,
    dietCategory: 'omnivore',
    trophicTier: 4,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'volcanic_magma_rift', 'ashplume_firebird', 'fire_avian'],
    sculpt(g) {
      sculptApexWingedDrakeChassis(g, {
        clawHex: 0x27272a,
        limbHex: 0x7c2d12,
        hideHex: 0x9a3412,
        bellyHex: 0xfdba74,
        backHex: 0x431407,
        jawHex: 0xfacc15,
        sparHex: 0x3f3f46,
        membraneHex: 0xea580c,
        membraneCh: CH_GLOW,
        eyeHex: 0xfef08a,
      });
      // Swept ember-ash crest & long triple-streamer cinder tail plumes (-Z)
      g.box(12, 17, 17, 13, 19, 21, 0xfacc15, CH_GLOW);
      g.box(9, 6, 2, 16, 8, 8, 0x3f3f46, CH_HARD);
      g.mirroredBox(8, 5, 0, 10, 7, 4, 0xf97316, CH_GLOW);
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
    voxelSizeMeters: 0.14,
    gridDims: [20, 20, 30],
    declaredPrimitives: 128,
    declaredVertices: 5500,
    weaknessDamageType: 'ice_slashing',
    primaryStratumIndex: 6,
    dietCategory: 'lithovore',
    trophicTier: 5,
    circadianHabit: 'diurnal',
    tags: ['monster', 'apex', 'volcanic_magma_rift', 'blacksteel_taildrake', 'brute_drake'],
    sculpt(g) {
      // Heavy brute-wyvern hindlegs grounded at y = 0
      g.mirroredBox(4, 0, 13, 6, 1, 18, 0x18181b, CH_HARD);
      g.mirroredBox(4, 2, 14, 6, 9, 17, 0x3f3f46, CH_BASE);
      // Sloped iron-armored torso, chin-horn skull (+Z) & colossal bladed black-steel anvil tail (-Z)
      g.box(5, 8, 10, 14, 15, 22, 0x27272a, CH_BASE);
      g.dorsalSpines(8, 11, 15, 11, 21, 2, 2, 0x18181b, 0x71717a, CH_HARD);
      g.box(6, 12, 22, 13, 17, 28, 0x18181b, CH_HARD);
      g.mirroredSet(6, 15, 25, 0xf97316, CH_GLOW);
      // Heavy black-steel tail sweeping back to massive metallic mace-blade block (z = 0..7)
      g.box(7, 8, 6, 12, 12, 10, 0x3f3f46, CH_BASE);
      g.box(4, 6, 0, 15, 13, 6, 0x18181b, CH_HARD);
      g.mirroredBox(3, 8, 1, 4, 10, 5, 0xd4d4d8, CH_HARD);
      g.box(8, 12, 1, 11, 13, 5, 0xf97316, CH_GLOW);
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
    voxelSizeMeters: 0.11,
    gridDims: [22, 14, 26],
    declaredPrimitives: 126,
    declaredVertices: 5300,
    weaknessDamageType: 'ice_piercing',
    primaryStratumIndex: 6,
    dietCategory: 'carnivore',
    trophicTier: 4,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'apex', 'volcanic_magma_rift', 'brimstone_twinsalamander', 'twin_amphibian'],
    sculpt(g) {
      // Splayed amphibious limbs grounded at y = 0 + wide low torso
      for (const lz of [7, 15]) {
        g.mirroredBox(1, 0, lz, 3, 2, lz + 2, 0x78350f, CH_HARD);
        g.mirroredBox(3, 2, lz, 5, 4, lz + 2, 0x4c1d95, CH_BASE);
      }
      g.box(4, 3, 6, 17, 8, 18, 0x3b0764, CH_BASE);
      // Diverging LEFT (sulfur-fire yellow) & RIGHT (noxious-purple) twin heads & inflated gular venom sacs!
      g.box(3, 5, 18, 9, 10, 24, 0x92400e, CH_BASE);
      g.box(4, 2, 19, 8, 5, 23, 0xfacc15, CH_GLOW);
      g.set(3, 9, 22, 0xf97316, CH_GLOW);

      g.box(12, 5, 18, 18, 10, 24, 0x581c87, CH_BASE);
      g.box(13, 2, 19, 17, 5, 23, 0xc084fc, CH_GLOW);
      g.set(18, 9, 22, 0xfef08a, CH_GLOW);

      // Finned amphibian tail (-Z)
      g.box(9, 2, 0, 12, 7, 6, 0x4c1d95, CH_BASE);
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
    voxelSizeMeters: 0.12,
    gridDims: [22, 19, 26],
    declaredPrimitives: 126,
    declaredVertices: 5300,
    weaknessDamageType: 'bludgeoning_sonic',
    primaryStratumIndex: 4,
    dietCategory: 'carnivore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'apex', 'subterranean_gloom_cavern', 'crystalcluster_blinddrake', 'blind_drake'],
    sculpt(g) {
      sculptHeavyQuadrupedChassis(g, {
        legX: 5,
        hindZ: 6,
        foreZ: 15,
        torsoY0: 5,
        torsoY1: 11,
        torsoZ0: 5,
        torsoZ1: 17,
        headY0: 8,
        headY1: 13,
        footHex: 0x475569,
        limbHex: 0xcbd5e1,
        hideHex: 0xe2e8f0,
        bellyHex: 0xf8fafc,
        backHex: 0x94a3b8,
        eyeHex: 0xa855f7,
      });
      // Eyeless pale armoured skull visor, sensory jaw barbels + multi-spire acoustic resonance crystal clusters!
      g.box(7, 10, 20, 14, 13, 24, 0xcbd5e1, CH_HARD);
      g.mirroredBox(6, 7, 21, 6, 10, 23, 0x94a3b8, CH_HARD);
      g.dorsalSpines(9, 12, 11, 6, 16, 2, 7, 0x7e22ce, 0xf0abfc, CH_GLOW);
      g.mirroredBox(5, 11, 8, 6, 15, 9, 0x38bdf8, CH_GLOW);
      g.mirroredBox(5, 11, 12, 6, 16, 13, 0xa855f7, CH_GLOW);
      g.mirroredBox(6, 11, 15, 7, 14, 16, 0x22d3ee, CH_GLOW);
      g.box(9, 6, 1, 12, 9, 5, 0xcbd5e1, CH_BASE);
      g.box(8, 7, 0, 13, 10, 2, 0xa855f7, CH_HARD);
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
    voxelSizeMeters: 0.11,
    gridDims: [22, 19, 24],
    declaredPrimitives: 128,
    declaredVertices: 5400,
    weaknessDamageType: 'fire_slashing',
    primaryStratumIndex: 4,
    dietCategory: 'symbiotic_colonial',
    trophicTier: 4,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'apex', 'subterranean_gloom_cavern', 'gloomfungus_scythebug', 'fungal_insect'],
    sculpt(g) {
      // 6 jointed indigo chitin legs grounded at y = 0
      for (const lz of [5, 10, 15]) {
        g.mirroredBox(2, 0, lz, 3, 4, lz + 1, 0x1e1b4b, CH_HARD);
        g.mirroredBox(3, 4, lz, 6, 6, lz + 1, 0x312e81, CH_BASE);
      }
      // Serrated indigo thorax & abdomen sprouting bioluminescent fungal caps on its back!
      g.box(6, 4, 3, 15, 10, 17, 0x312e81, CH_HARD);
      g.dorsalSpines(7, 14, 10, 5, 15, 3, 2, 0x1e1b4b, 0x818cf8, CH_HARD);
      g.mirroredBox(6, 11, 7, 9, 14, 10, 0xc084fc, CH_GLOW);
      g.box(8, 12, 11, 13, 16, 15, 0x22d3ee, CH_GLOW);
      // Serrated fore-scythe limbs (+Z)
      g.mirroredBox(5, 6, 17, 7, 12, 22, 0x4f46e5, CH_HARD);
      g.mirroredSet(8, 9, 18, 0xfef08a, CH_GLOW);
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
    voxelSizeMeters: 0.13,
    gridDims: [22, 18, 28],
    declaredPrimitives: 126,
    declaredVertices: 5400,
    weaknessDamageType: 'thunder_bludgeoning',
    primaryStratumIndex: 3,
    dietCategory: 'lithovore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    tags: ['monster', 'apex', 'subterranean_gloom_cavern', 'darkmagnet_armorrhino', 'magnet_rhino'],
    sculpt(g) {
      sculptHeavyQuadrupedChassis(g, {
        legX: 4,
        hindZ: 6,
        foreZ: 16,
        torsoY0: 5,
        torsoY1: 13,
        torsoZ0: 5,
        torsoZ1: 18,
        headY0: 6,
        headY1: 12,
        footHex: 0x09090b,
        limbHex: 0x27272a,
        hideHex: 0x3f3f46,
        bellyHex: 0x52525b,
        backHex: 0x18181b,
        eyeHex: 0x38bdf8,
      });
      // Overlapping magnetite shoulder armor plates, glowing magnetic flux lines & colossal twin iron nose-horn (+Z)
      g.box(3, 7, 13, 18, 15, 18, 0x18181b, CH_HARD);
      g.mirroredBox(3, 10, 9, 4, 13, 12, 0x6366f1, CH_GLOW);
      g.box(8, 6, 22, 13, 10, 25, 0x27272a, CH_HARD);
      g.box(9, 8, 24, 12, 17, 27, 0xd4d4d8, CH_HARD);
      g.box(10, 14, 26, 11, 17, 27, 0x38bdf8, CH_GLOW);
      g.box(9, 8, 2, 12, 10, 5, 0x27272a, CH_BASE);
    },
  }),
]);
