/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_a/sculptorsDwarfGnomeHalforc.js
 * Procedural 3D micro-voxel sculptors & Route C v2 civilian wardrobe specs for:
 *   - Group 3 (15 items): Dwarf, Gnome & Half-Orc Workshop, Tinker & Frontier Attire
 *
 * Every garment exposes >= 10 distinct colors, rests grounded at y === 0,
 * and passes 6-BFS with 0 floating voxels.
 */

import {
  CH_EMPTY,
  CH_FIXED,
  CH_PRIMARY,
  CH_SECONDARY,
  CIV_HW,
  CivilianVoxelGrid,
  SHADE_BASE,
  SHADE_BRIGHT,
  SHADE_DARK,
  SHADE_DEEP,
  SHADE_HIGHLIGHT,
} from './civilianVoxelMesher.js';

function stampThreeHardware(g, x, y, z, h1, h2, h3) {
  g.setFixed(x - 1, y, z, h1);
  g.setFixed(x, y, z, h2);
  g.setFixed(x + 1, y, z, h3);
}

// ============================================================================
// Group 3 Sculptors: 15 Dwarf, Gnome & Half-Orc Workshop & Frontier Garments
// ============================================================================

function sculptDwarfThickForgeApron() {
  const g = new CivilianVoxelGrid(20, 20, 18, 0.026);
  for (let vy = 0; vy <= 15; vy += 1) {
    const flare = vy <= 2 ? 1 : 0;
    const band = Math.floor(vy / 3) % 4;
    const sh =
      vy === 0
        ? SHADE_DEEP
        : vy >= 14
          ? SHADE_HIGHLIGHT
          : band === 0
            ? SHADE_BASE
            : band === 1
              ? SHADE_DARK
              : band === 2
                ? SHADE_BRIGHT
                : SHADE_BASE;
    g.octagonalBand(10, 9, vy, vy, 6 + flare, 5, 2, CH_PRIMARY, sh);
  }
  g.pipingBorder(10, 9, 0, 7, 5, CH_SECONDARY);
  // Double-thick scorch-shield front leather bib skirt (`x = 7..13, y = 2..15, z = 14`)
  g.box(7, 2, 14, 13, 8, 14, CH_SECONDARY, SHADE_DARK);
  g.box(7, 9, 14, 13, 14, 14, CH_SECONDARY, SHADE_BASE);
  g.box(8, 11, 14, 12, 13, 14, CH_SECONDARY, SHADE_BRIGHT);
  g.box(7, 1, 14, 13, 1, 14, CH_SECONDARY, SHADE_DEEP);
  // Heavy riveted forge belt (`y = 16..17`) + cast-iron hammer holster at right hip
  g.octagonalBand(10, 9, 16, 17, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(16, 11, 9, 16, 16, 10, CH_FIXED, CIV_HW.castIron);
  g.setFixed(16, 10, 9, CIV_HW.darkIron);
  stampThreeHardware(g, 10, 16, 14, CIV_HW.agedBrass, CIV_HW.warmBronze, CIV_HW.agedBrass);
  return g;
}

function sculptDwarfMinerBuckleJacket() {
  const g = new CivilianVoxelGrid(20, 22, 18, 0.028);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 6, rz: 5, hemY1: 6, torsoY1: 19 });
  // Padded rock-fall shoulder yokes + triple copper chest clasps & lantern hook
  g.box(4, 17, 7, 6, 19, 11, CH_SECONDARY, SHADE_DARK);
  g.box(14, 17, 7, 16, 19, 11, CH_SECONDARY, SHADE_DARK);
  for (const by of [11, 14, 17]) {
    g.setFixed(10, by, 14, CIV_HW.warmBronze);
  }
  g.setFixed(8, 9, 14, CIV_HW.amberWatch);
  g.setFixed(12, 9, 14, CIV_HW.castIron);
  return g;
}

function sculptDwarfBrewerCaskKilt() {
  const g = new CivilianVoxelGrid(20, 20, 18, 0.026);
  for (let vy = 0; vy <= 15; vy += 1) {
    const rad = 6 + Math.floor((15 - vy) / 6);
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const cut = Math.round((rad + 5) * 0.76);
        if (adx + adz > cut) continue;
        if (adx <= rad - 2 && adz <= 3 && adx + adz <= cut - 3) continue;
        if (vy === 0) {
          g.setSecondary(10 + dx, vy, 9 + dz, (dx & 1) === 0 ? SHADE_BRIGHT : SHADE_DEEP);
        } else if ((adx & 1) === 0) {
          const pSh = vy >= 13 ? SHADE_HIGHLIGHT : vy >= 9 ? SHADE_BRIGHT : vy >= 5 ? SHADE_BASE : SHADE_DARK;
          g.setPrimary(10 + dx, vy, 9 + dz, pSh);
        } else {
          g.setPrimary(10 + dx, vy, 9 + dz, vy <= 3 ? SHADE_DEEP : SHADE_DARK);
        }
      }
    }
  }
  // Hopped-canvas brewer wiping towel & oak spigot tap at right hip
  g.box(7, 6, 14, 13, 14, 14, CH_SECONDARY, SHADE_BASE);
  g.box(7, 14, 14, 13, 15, 14, CH_SECONDARY, SHADE_DARK);
  g.octagonalBand(10, 9, 16, 17, 6, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.box(16, 12, 9, 16, 16, 10, CH_FIXED, CIV_HW.walnutButton);
  stampThreeHardware(g, 10, 16, 14, CIV_HW.agedBrass, CIV_HW.brightGold, CIV_HW.warmBronze);
  return g;
}

function sculptDwarfMasonDustproofCoat() {
  const g = new CivilianVoxelGrid(20, 24, 18, 0.028);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 6, rz: 5, hemY1: 8, torsoY1: 19, sideSlits: true });
  // High dust-seal stand collar overlapping torso top at vy = 19..21 + side chisel pockets
  g.octagonalBand(10, 9, 19, 21, 5, 4, 2, CH_SECONDARY, SHADE_DARK);
  g.box(4, 3, 8, 4, 7, 11, CH_SECONDARY, SHADE_DEEP);
  g.box(16, 3, 8, 16, 7, 11, CH_SECONDARY, SHADE_DEEP);
  stampThreeHardware(g, 10, 10, 14, CIV_HW.castIron, CIV_HW.darkIron, CIV_HW.hornToggle);
  return g;
}

function sculptDwarfHighlandWoolCloak() {
  const g = new CivilianVoxelGrid(22, 26, 14, 0.032);
  g.sculptDrapePanel({ cx: 11, y0: 0, y1: 21, topHalfW: 6, bottomHalfW: 9, topZ: 7, flareBackSteps: 3, thick: 2 });
  // Thick curly ram-fleece shoulder mantle with solid front bridge & hammered bronze clasp
  g.box(4, 18, 5, 18, 23, 10, CH_SECONDARY, SHADE_BRIGHT);
  g.box(7, 19, 8, 15, 23, 11, CH_EMPTY);
  g.box(6, 20, 10, 16, 21, 10, CH_SECONDARY, SHADE_DARK);
  stampThreeHardware(g, 11, 21, 10, CIV_HW.agedBrass, CIV_HW.brightGold, CIV_HW.warmBronze);
  return g;
}

function sculptGnomeCogworkToolTunic() {
  const g = new CivilianVoxelGrid(20, 20, 18, 0.024);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 6, rz: 5, hemY1: 6, torsoY1: 18 });
  // Cross-chest multi-slot tinker leather bandolier + brass vernier caliper & gear wrench
  for (let step = 0; step < 6; step += 1) {
    g.box(7 + step, 17 - step, 14, 8 + step, 18 - step, 14, CH_SECONDARY, SHADE_DARK);
  }
  g.setFixed(8, 15, 14, CIV_HW.emeraldLens);
  stampThreeHardware(g, 10, 8, 14, CIV_HW.agedBrass, CIV_HW.brightGold, CIV_HW.castIron);
  return g;
}

function sculptGnomeWatchmakerApronSuit() {
  const g = new CivilianVoxelGrid(20, 20, 18, 0.024);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 6, rz: 5, hemY1: 7, torsoY1: 18, frontApron: true });
  // Compartmentalized suede gear-catching tray pocket + brass loupe & veinsilver tweezers
  g.box(7, 8, 14, 13, 10, 15, CH_SECONDARY, SHADE_DARK);
  g.box(7, 7, 14, 13, 7, 15, CH_SECONDARY, SHADE_DEEP);
  stampThreeHardware(g, 10, 10, 15, CIV_HW.brightGold, CIV_HW.amberWatch, CIV_HW.veinsilver);
  g.setFixed(9, 15, 14, CIV_HW.agedBrass);
  return g;
}

function sculptGnomeAlchemistSplashRobe() {
  const g = new CivilianVoxelGrid(20, 22, 18, 0.025);
  g.sculptBeltedCivilianTunic({ cx: 10, cz: 9, rx: 6, rz: 5, hemY1: 8, torsoY1: 19, sideSlits: true });
  // Asymmetric beeswaxed splash-shield front lapel & three reagent-vial loops
  g.box(8, 10, 14, 13, 17, 14, CH_SECONDARY, SHADE_BASE);
  g.box(12, 10, 14, 13, 17, 14, CH_SECONDARY, SHADE_DEEP);
  g.setFixed(9, 12, 14, CIV_HW.emeraldLens);
  g.setFixed(11, 12, 14, CIV_HW.amberWatch);
  g.setFixed(12, 15, 14, CIV_HW.agedBrass);
  g.setFixed(10, 9, 14, CIV_HW.walnutButton);
  return g;
}

function sculptGnomeGoggleLeatherAviator() {
  const g = new CivilianVoxelGrid(18, 15, 20, 0.022);
  // Long fleece-lined leather earflaps grounded at vy = 0..6 (`x = 4..5` and `x = 12..13`)
  for (const ex of [4, 12]) {
    g.box(ex, 0, 8, ex + 1, 1, 11, CH_SECONDARY, SHADE_BRIGHT);
    g.box(ex, 2, 8, ex + 1, 3, 11, CH_PRIMARY, SHADE_DEEP);
    g.box(ex, 4, 8, ex + 1, 6, 11, CH_PRIMARY, SHADE_DARK);
    g.setSecondary(ex, 2, 11, SHADE_BASE);
    g.setSecondary(ex, 4, 11, SHADE_DARK);
  }
  g.setSecondary(4, 1, 11, SHADE_DEEP);
  // Soft leather aviator dome (`vy = 5..13`)
  g.octagonalBand(9, 9, 5, 7, 5, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalBand(9, 9, 8, 10, 5, 5, 5, CH_PRIMARY, SHADE_BASE);
  g.octagonalBand(9, 9, 11, 12, 4, 4, 4, CH_PRIMARY, SHADE_BRIGHT);
  g.octagonalBand(9, 9, 13, 13, 2, 2, 2, CH_PRIMARY, SHADE_HIGHLIGHT);
  // Open front face cutout below brow + warm shearling brow pad
  g.box(6, 5, 12, 11, 7, 15, CH_EMPTY);
  g.box(5, 8, 14, 12, 8, 14, CH_SECONDARY, SHADE_BRIGHT);
  // Twin brass-rimmed emerald aviator goggles resting on forehead (`vy = 9..10`)
  g.box(6, 9, 14, 7, 10, 15, CH_FIXED, CIV_HW.agedBrass);
  g.setFixed(6, 9, 15, CIV_HW.emeraldLens);
  g.setFixed(8, 9, 14, CIV_HW.darkIron);
  g.setFixed(9, 9, 14, CIV_HW.darkIron);
  g.box(10, 9, 14, 11, 10, 15, CH_FIXED, CIV_HW.agedBrass);
  g.setFixed(11, 9, 15, CIV_HW.emeraldLens);
  return g;
}

function sculptHalforcFurJerkinVest() {
  const g = new CivilianVoxelGrid(22, 22, 18, 0.028);
  g.sculptBeltedCivilianTunic({ cx: 11, cz: 9, rx: 7, rz: 5, hemY1: 6, torsoY1: 19 });
  // Broad shaggy winter-beast fur shoulder & collar mantle + carved bone chest toggles
  g.box(3, 17, 6, 6, 20, 12, CH_SECONDARY, SHADE_BRIGHT);
  g.box(16, 17, 6, 19, 20, 12, CH_SECONDARY, SHADE_BRIGHT);
  g.setFixed(11, 14, 14, CIV_HW.hornToggle);
  g.setFixed(11, 11, 14, CIV_HW.hornToggle);
  stampThreeHardware(g, 11, 8, 14, CIV_HW.darkIron, CIV_HW.castIron, CIV_HW.warmBronze);
  return g;
}

function sculptHalforcFrontierWolfpeltCape() {
  const g = new CivilianVoxelGrid(24, 26, 14, 0.032);
  g.sculptDrapePanel({ cx: 12, y0: 0, y1: 21, topHalfW: 7, bottomHalfW: 10, topZ: 7, flareBackSteps: 3, thick: 2 });
  // Thick grey-wolf guard-hair ruff across shoulders + iron chain & bone fang clasp
  g.box(4, 18, 5, 20, 24, 10, CH_SECONDARY, SHADE_BASE);
  g.box(8, 19, 8, 16, 24, 11, CH_EMPTY);
  g.box(6, 20, 10, 18, 21, 10, CH_SECONDARY, SHADE_DARK);
  stampThreeHardware(g, 12, 21, 10, CIV_HW.hornToggle, CIV_HW.darkIron, CIV_HW.castIron);
  return g;
}

function sculptHalforcLumberjackFlannel() {
  const g = new CivilianVoxelGrid(22, 22, 18, 0.028);
  g.sculptBeltedCivilianTunic({ cx: 11, cz: 9, rx: 7, rz: 5, hemY1: 7, torsoY1: 19, striped: true });
  // Double-canvas timber-carrying shoulder reinforcement pads + horn buttons
  g.box(4, 16, 7, 6, 19, 12, CH_SECONDARY, SHADE_DEEP);
  g.box(16, 16, 7, 18, 19, 12, CH_SECONDARY, SHADE_DEEP);
  stampThreeHardware(g, 11, 9, 14, CIV_HW.castIron, CIV_HW.hornToggle, CIV_HW.walnutButton);
  return g;
}

function sculptHalforcPorterWideGirdle() {
  const g = new CivilianVoxelGrid(22, 18, 18, 0.026);
  // Pleated canvas hip & rear thigh-guard flaps (`y = 0..10`) feeding into wide lumbar belt (`y = 9..15`)
  g.sculptDrapePanel({ cx: 11, y0: 0, y1: 10, topHalfW: 6, bottomHalfW: 8, topZ: 6, flareBackSteps: 2, thick: 2 });
  g.octagonalBand(11, 9, 9, 15, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalBand(11, 9, 11, 13, 7, 5, 2, CH_SECONDARY, SHADE_DARK);
  g.octagonalBand(11, 9, 15, 15, 7, 5, 2, CH_PRIMARY, SHADE_HIGHLIGHT);
  // Heavy double-prong brass & iron lumbar buckle plate + cargo rope hooks
  g.box(9, 11, 14, 13, 13, 14, CH_FIXED, CIV_HW.agedBrass);
  g.setFixed(10, 12, 14, CIV_HW.darkIron);
  g.setFixed(12, 12, 14, CIV_HW.castIron);
  g.setFixed(18, 11, 9, CIV_HW.hempRope);
  return g;
}

function sculptHalforcSnowfieldPutteePants() {
  const g = new CivilianVoxelGrid(22, 22, 18, 0.026);
  // Left (`lx = 7`) & right (`lx = 15`) crisis-crossed wool puttee wraps (`y = 0..7`) + quilted thighs (`y = 8..13`)
  for (const lx of [7, 15]) {
    g.octagonalBand(lx, 9, 0, 1, 3, 3, 2, CH_SECONDARY, SHADE_BRIGHT);
    g.octagonalBand(lx, 9, 2, 3, 3, 3, 2, CH_SECONDARY, SHADE_BASE);
    g.octagonalBand(lx, 9, 4, 5, 3, 3, 2, CH_SECONDARY, SHADE_DARK);
    g.octagonalBand(lx, 9, 6, 6, 3, 3, 2, CH_SECONDARY, SHADE_DEEP);
    g.octagonalBand(lx, 9, 7, 7, 3, 3, 2, CH_PRIMARY, SHADE_DEEP);
    g.octagonalBand(lx, 9, 8, 9, 4, 4, 2, CH_PRIMARY, SHADE_DARK);
    g.octagonalBand(lx, 9, 10, 11, 4, 4, 2, CH_PRIMARY, SHADE_BASE);
    g.octagonalBand(lx, 9, 12, 13, 4, 4, 2, CH_PRIMARY, SHADE_BRIGHT);
    g.setFixed(lx, 5, 12, CIV_HW.castIron);
  }
  // Joined quilted waist & pelts (`y = 13..18`)
  g.octagonalBand(11, 9, 13, 16, 7, 5, 2, CH_PRIMARY, SHADE_BASE);
  g.octagonalBand(11, 9, 16, 16, 7, 5, 2, CH_PRIMARY, SHADE_HIGHLIGHT);
  g.octagonalBand(11, 9, 17, 18, 7, 5, 2, CH_SECONDARY, SHADE_DARK);
  stampThreeHardware(g, 11, 17, 14, CIV_HW.darkIron, CIV_HW.agedBrass, CIV_HW.hornToggle);
  return g;
}

function sculptHalforcIronthornWindHood() {
  const g = new CivilianVoxelGrid(20, 18, 20, 0.024);
  // Shoulder-draped windproof felt mantle skirt (`y = 0..6`)
  g.octagonalBand(10, 10, 0, 1, 7, 6, 2, CH_SECONDARY, SHADE_BRIGHT);
  g.octagonalBand(10, 10, 2, 3, 7, 6, 2, CH_SECONDARY, SHADE_DARK);
  g.setSecondary(10, 1, 16, SHADE_BASE);
  g.setSecondary(10, 3, 16, SHADE_DEEP);
  g.octagonalBand(10, 10, 4, 6, 6, 5, 2, CH_PRIMARY, SHADE_DEEP);
  // Windproof cowl chamber (`y = 7..15`) with pointed rear snow-shedding peak
  g.octagonalBand(10, 10, 7, 10, 5, 5, 2, CH_PRIMARY, SHADE_DARK);
  g.octagonalBand(10, 10, 11, 13, 5, 5, 5, CH_PRIMARY, SHADE_BASE);
  g.octagonalBand(10, 10, 14, 15, 4, 4, 4, CH_PRIMARY, SHADE_BRIGHT);
  g.box(9, 13, 4, 11, 15, 5, CH_PRIMARY, SHADE_HIGHLIGHT);
  // Open front visor slit (`x = 8..12, y = 7..11, z = 13..16`) + iron throat storm-straps
  g.box(8, 7, 13, 12, 11, 16, CH_EMPTY);
  stampThreeHardware(g, 10, 5, 15, CIV_HW.darkIron, CIV_HW.castIron, CIV_HW.hornToggle);
  return g;
}

// ============================================================================
// Exported 15 Specs (Group 3: Dwarf, Gnome & Half-Orc)
// ============================================================================

export const DWARF_GNOME_HALFORC_SPECS = [
  {
    id: 'c11_wda_dwf_thick_forge_apron',
    name: '矮人厚革锻裙',
    nameEn: 'Dwarven Heavy-Hide Blacksmith Forge Kilt',
    lore: '双层油脂熟牛皮铆接的矮人铁匠护腿锻裙，前片加厚防飞溅火星，右侧皮环可挂锻锤火钳，久烤亦不开裂。',
    slot: 'lower_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.032,
    polityId: 'commonwealth_copperanvil',
    raceTag: 'race_dwarf',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['volcanic_foundry', 'temperate_highland'],
    defaultPrimaryDyeId: 'dye_oiled_oxhide_brown',
    defaultSecondaryDyeId: 'dye_soot_charred_bib',
    defaultPrimaryHex: 0x6b442b,
    defaultSecondaryHex: 0x3d2e26,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'dwarf', 'forge_apron'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.26,
    boundsHalfD: 0.24,
    boundsHeight: 0.48,
    declaredPrimitives: 50,
    declaredVertices: 2420,
    sculptFn: sculptDwarfThickForgeApron,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'dwarf_forge_leather_apron',
      stiffness: 0.66,
      damping: 0.46,
      windScale: 0.46,
      collisionRadius: 0.16,
      maxSwingDeg: 26,
      materialFinish: 'oiled_leather_matte',
      primaryZoneLabel: '熟革裙身',
      secondaryZoneLabel: '防烫护片',
    },
  },
  {
    id: 'c11_wda_dwf_miner_buckle_jacket',
    name: '矿工铜扣肩衣',
    nameEn: 'Copper-Buckled Tunnel Miner Work Jacket',
    lore: '铜砧矿道采掘工常穿的粗帆布短夹克，双肩缝有防落石厚毡垫，胸前横扣三排黄铜搭扣并设矿灯挂钩。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.032,
    polityId: 'commonwealth_copperanvil',
    raceTag: 'race_dwarf',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['subterranean_cavern', 'temperate_highland'],
    defaultPrimaryDyeId: 'dye_slate_tunnel_canvas',
    defaultSecondaryDyeId: 'dye_ochre_felt_yoke',
    defaultPrimaryHex: 0x4b535c,
    defaultSecondaryHex: 0x9c6e38,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'dwarf', 'miner_jacket'],
    voxelSizeMeters: 0.028,
    boundsHalfW: 0.28,
    boundsHalfD: 0.25,
    boundsHeight: 0.62,
    declaredPrimitives: 52,
    declaredVertices: 2520,
    sculptFn: sculptDwarfMinerBuckleJacket,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'miner_jacket_utility_hem',
      stiffness: 0.56,
      damping: 0.40,
      windScale: 0.58,
      collisionRadius: 0.15,
      maxSwingDeg: 30,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '矿道帆衣',
      secondaryZoneLabel: '厚毡护肩',
    },
  },
  {
    id: 'c11_wda_dwf_brewer_cask_kilt',
    name: '酿酒橡木桶裙',
    nameEn: 'Oak-Stave Pleated Brewer Cask Kilt',
    lore: '仿橡木酒桶板纹压褶的矮人酒坊厚呢围裙，腰系防泼麻布抹巾与黄铜酒塞钥匙，搬桶滚槽耐磨耐湿。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.028,
    polityId: 'commonwealth_copperanvil',
    raceTag: 'race_dwarf',
    rarityTier: 1,
    guildRank: 'F',
    biomeTags: ['temperate_highland', 'capital_terrace'],
    defaultPrimaryDyeId: 'dye_roasted_malt_wool',
    defaultSecondaryDyeId: 'dye_hops_burlap_towel',
    defaultPrimaryHex: 0x70492c,
    defaultSecondaryHex: 0xc8b282,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'dwarf', 'brewer_kilt'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.26,
    boundsHalfD: 0.24,
    boundsHeight: 0.48,
    declaredPrimitives: 54,
    declaredVertices: 2680,
    sculptFn: sculptDwarfBrewerCaskKilt,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'brewer_cask_pleat_kilt',
      stiffness: 0.48,
      damping: 0.34,
      windScale: 0.72,
      collisionRadius: 0.15,
      maxSwingDeg: 36,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '木纹褶呢',
      secondaryZoneLabel: '麻布抹巾',
    },
  },
  {
    id: 'c11_wda_dwf_mason_dustproof_coat',
    name: '石匠防尘帆服',
    nameEn: 'Quarry Mason Stand-Collar Dustcoat',
    lore: '采石场矮人石匠穿的立领密织灰帆工服，暗门襟阻隔石粉钻入衣内，下摆双侧插袋可稳放墨斗与扁凿。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.032,
    polityId: 'commonwealth_copperanvil',
    raceTag: 'race_dwarf',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['temperate_highland', 'subterranean_cavern'],
    defaultPrimaryDyeId: 'dye_granite_dust_canvas',
    defaultSecondaryDyeId: 'dye_basalt_collar_trim',
    defaultPrimaryHex: 0x87898c,
    defaultSecondaryHex: 0x454a52,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'NECK'],
    preserveMask: ['HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'neck', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'dwarf', 'mason_coat'],
    voxelSizeMeters: 0.028,
    boundsHalfW: 0.28,
    boundsHalfD: 0.25,
    boundsHeight: 0.66,
    declaredPrimitives: 54,
    declaredVertices: 2640,
    sculptFn: sculptDwarfMasonDustproofCoat,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'mason_dustcoat_side_vents',
      stiffness: 0.54,
      damping: 0.38,
      windScale: 0.64,
      collisionRadius: 0.15,
      maxSwingDeg: 32,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '密织灰帆',
      secondaryZoneLabel: '防尘立领',
    },
  },
  {
    id: 'c11_wda_dwf_highland_wool_cloak',
    name: '山国羊毛寒氅',
    nameEn: 'Highland Ram-Fleece Winter Broadcloak',
    lore: '高岭寒风中矮人商旅披挂的粗纺盘羊绒厚氅，领肩覆一层卷毛皮衬并以锤纹青铜扣锁紧，御雪挡风。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.068,
    polityId: 'commonwealth_copperanvil',
    raceTag: 'race_dwarf',
    rarityTier: 2,
    guildRank: 'D',
    biomeTags: ['temperate_highland', 'subarctic_tundra'],
    defaultPrimaryDyeId: 'dye_highland_heather_wool',
    defaultSecondaryDyeId: 'dye_curly_ram_fleece',
    defaultPrimaryHex: 0x5c382c,
    defaultSecondaryHex: 0xd8cfc0,
    bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'dwarf', 'highland_cloak'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.36,
    boundsHalfD: 0.24,
    boundsHeight: 0.84,
    declaredPrimitives: 46,
    declaredVertices: 2220,
    sculptFn: sculptDwarfHighlandWoolCloak,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'dwarf_highland_heavy_cape',
      stiffness: 0.56,
      damping: 0.42,
      windScale: 0.68,
      collisionRadius: 0.18,
      maxSwingDeg: 36,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '盘羊厚呢',
      secondaryZoneLabel: '卷毛肩领',
    },
  },
  {
    id: 'c11_wda_gnm_cogwork_tool_tunic',
    name: '侏儒齿轮工衣',
    nameEn: 'Gnomish Cogwork Bandolier Tool Tunic',
    lore: '侏儒机巧匠修身短袖工衣，斜挎多孔皮质零件带并插有黄铜游标卡尺与小扳手，抬臂旋拧灵活利落。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.025,
    polityId: 'neutral_clockwork_relic_expedition',
    raceTag: 'race_gnome',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['capital_terrace', 'subterranean_cavern'],
    defaultPrimaryDyeId: 'dye_workshop_teal_twill',
    defaultSecondaryDyeId: 'dye_saddle_strap_leather',
    defaultPrimaryHex: 0x2e636e,
    defaultSecondaryHex: 0x855433,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'gnome', 'tinker_tunic'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.22,
    boundsHeight: 0.48,
    declaredPrimitives: 48,
    declaredVertices: 2340,
    sculptFn: sculptGnomeCogworkToolTunic,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'gnome_tinker_tunic_hem',
      stiffness: 0.46,
      damping: 0.34,
      windScale: 0.74,
      collisionRadius: 0.13,
      maxSwingDeg: 34,
      materialFinish: 'woven_linen_matte',
      primaryZoneLabel: '机巧工衫',
      secondaryZoneLabel: '斜挎皮带',
    },
  },
  {
    id: 'c11_wda_gnm_watchmaker_apron_suit',
    name: '钟表匠皮裙装',
    nameEn: 'Watchmaker Suede-Bib Loupe Apron Suit',
    lore: '麂皮软围裙与细棉衬衣合裁的钟表匠工作装，腰兜内衬绒布分格防齿轮滚落，胸口挂单筒放大铜镜。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.030,
    polityId: 'neutral_clockwork_relic_expedition',
    raceTag: 'race_gnome',
    rarityTier: 2,
    guildRank: 'D',
    biomeTags: ['capital_terrace', 'starlit_plateau'],
    defaultPrimaryDyeId: 'dye_ivory_poplin_shirt',
    defaultSecondaryDyeId: 'dye_amber_suede_apron',
    defaultPrimaryHex: 0xded9cc,
    defaultSecondaryHex: 0x8f5b34,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'PELVIS'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'gnome', 'watchmaker_suit'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.22,
    boundsHeight: 0.48,
    declaredPrimitives: 52,
    declaredVertices: 2440,
    sculptFn: sculptGnomeWatchmakerApronSuit,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'watchmaker_suede_tray_skirt',
      stiffness: 0.50,
      damping: 0.36,
      windScale: 0.66,
      collisionRadius: 0.13,
      maxSwingDeg: 30,
      materialFinish: 'oiled_leather_matte',
      primaryZoneLabel: '细棉衬衣',
      secondaryZoneLabel: '麂皮分兜',
    },
  },
  {
    id: 'c11_wda_gnm_alchemist_splash_robe',
    name: '炼金防溅短袍',
    nameEn: 'Beeswaxed Alchemist Splash-Guard Coat',
    lore: '涂有蜂蜡防酸层的侏儒炼金房侧扣短袍，斜襟双层遮护胸腹，肋侧设有三枚软木塞试瓶防撞皮箍。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.032,
    polityId: 'neutral_mistfen_apothecary_coven',
    raceTag: 'race_gnome',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['mistfen_wetland', 'capital_terrace'],
    defaultPrimaryDyeId: 'dye_beeswax_plum_canvas',
    defaultSecondaryDyeId: 'dye_slate_acid_shield',
    defaultPrimaryHex: 0x5d3b54,
    defaultSecondaryHex: 0x9aa39e,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'PELVIS'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'gnome', 'alchemist_robe'],
    voxelSizeMeters: 0.025,
    boundsHalfW: 0.25,
    boundsHalfD: 0.23,
    boundsHeight: 0.55,
    declaredPrimitives: 50,
    declaredVertices: 2460,
    sculptFn: sculptGnomeAlchemistSplashRobe,
    clothSpec: {
      partArchetype: 'split_robe_tail',
      anchorBone: 'pelvis_back',
      clothZone: 'alchemist_waxed_coat_skirts',
      stiffness: 0.52,
      damping: 0.38,
      windScale: 0.68,
      collisionRadius: 0.14,
      maxSwingDeg: 34,
      materialFinish: 'waxed_oilskin_semigloss',
      primaryZoneLabel: '涂蜡袍身',
      secondaryZoneLabel: '斜襟护层',
    },
  },
  {
    id: 'c11_wda_gnm_goggle_leather_aviator',
    name: '风镜软皮飞帽',
    nameEn: 'Fleece-Lined Goggle Leather Aviator Cap',
    lore: '内衬绵羊绒的侏儒软牛皮护耳风帽，额前扣一对黄铜框翠绿防风镜片，两侧长护耳垂落紧贴双颊。',
    slot: 'headwear_hat',
    shellLayer: 2,
    shellOffsetMeters: 0.024,
    polityId: 'neutral_clockwork_relic_expedition',
    raceTag: 'race_gnome',
    rarityTier: 2,
    guildRank: 'D',
    biomeTags: ['starlit_plateau', 'temperate_highland'],
    defaultPrimaryDyeId: 'dye_aviator_chestnut_hide',
    defaultSecondaryDyeId: 'dye_warm_shearling_lining',
    defaultPrimaryHex: 0x6e4228,
    defaultSecondaryHex: 0xe3d6be,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'gnome', 'goggle_aviator_cap'],
    voxelSizeMeters: 0.022,
    boundsHalfW: 0.20,
    boundsHalfD: 0.22,
    boundsHeight: 0.33,
    declaredPrimitives: 44,
    declaredVertices: 1680,
    sculptFn: sculptGnomeGoggleLeatherAviator,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'head_occipital',
      clothZone: 'aviator_cap_earflap_straps',
      stiffness: 0.38,
      damping: 0.28,
      windScale: 0.86,
      collisionRadius: 0.09,
      maxSwingDeg: 38,
      materialFinish: 'oiled_leather_matte',
      primaryZoneLabel: '软革帽壳',
      secondaryZoneLabel: '羊绒护耳',
    },
  },
  {
    id: 'c11_wda_horc_fur_jerkin_vest',
    name: '半兽毛皮坎肩',
    nameEn: 'Half-Orc Rawhide Fur-Trimmed Jerkin',
    lore: '半兽人猎户以粗犷生牛皮拼接冬兽毛领裁成的宽肩无袖坎肩，骨扣结实耐扯，挥斧拉弓双臂毫无束缚。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    polityId: 'marches_ironthorn',
    raceTag: 'race_half_orc',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['subarctic_tundra', 'steppe_grassland'],
    defaultPrimaryDyeId: 'dye_tanned_bison_rawhide',
    defaultSecondaryDyeId: 'dye_frost_badger_fur',
    defaultPrimaryHex: 0x63452f,
    defaultSecondaryHex: 0xbcb5a6,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN'],
    preserveMask: ['NECK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'pelvis'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'half_orc', 'fur_jerkin'],
    voxelSizeMeters: 0.028,
    boundsHalfW: 0.31,
    boundsHalfD: 0.25,
    boundsHeight: 0.62,
    declaredPrimitives: 52,
    declaredVertices: 2660,
    sculptFn: sculptHalforcFurJerkinVest,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'rawhide_jerkin_lower_flaps',
      stiffness: 0.58,
      damping: 0.42,
      windScale: 0.56,
      collisionRadius: 0.16,
      maxSwingDeg: 30,
      materialFinish: 'oiled_leather_matte',
      primaryZoneLabel: '生皮坎肩',
      secondaryZoneLabel: '冬兽毛领',
    },
  },
  {
    id: 'c11_wda_horc_frontier_wolfpelt_cape',
    name: '边塞狼皮猎氅',
    nameEn: 'Frontier Grey-Wolf Pelt Hunter Mantle',
    lore: '铁荆边塞巡猎手整张灰狼厚皮硝制的大氅，肩颈堆叠浓密防风针毛并以黑铁链兽牙扣固定，抗寒极佳。',
    slot: 'cloak_backpiece',
    shellLayer: 4,
    shellOffsetMeters: 0.070,
    polityId: 'marches_ironthorn',
    raceTag: 'race_half_orc',
    rarityTier: 2,
    guildRank: 'D',
    biomeTags: ['subarctic_tundra', 'steppe_grassland'],
    defaultPrimaryDyeId: 'dye_timber_wolf_ash_pelt',
    defaultSecondaryDyeId: 'dye_silver_mane_ruff',
    defaultPrimaryHex: 0x52575e,
    defaultSecondaryHex: 0xc4c7cc,
    bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: ['heavy_back_siege_frame'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'half_orc', 'wolfpelt_cape'],
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.38,
    boundsHalfD: 0.24,
    boundsHeight: 0.84,
    declaredPrimitives: 48,
    declaredVertices: 2340,
    sculptFn: sculptHalforcFrontierWolfpeltCape,
    clothSpec: {
      partArchetype: 'long_cape',
      anchorBone: 'clavicle_bridge',
      clothZone: 'frontier_wolfpelt_heavy_drape',
      stiffness: 0.58,
      damping: 0.42,
      windScale: 0.66,
      collisionRadius: 0.19,
      maxSwingDeg: 36,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '灰狼厚皮',
      secondaryZoneLabel: '针毛肩领',
    },
  },
  {
    id: 'c11_wda_horc_lumberjack_flannel',
    name: '伐木厚格绒衫',
    nameEn: 'Timber-Camp Brushed Plaid Flannel Shirt',
    lore: '林场半兽人伐木工钟爱的红黑粗格起绒厚衫，肩背加衬双层耐磨帆布垫肩，挽袖扛木吸汗且不磨皮肉。',
    slot: 'upper_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.028,
    polityId: 'marches_ironthorn',
    raceTag: 'race_half_orc',
    rarityTier: 0,
    guildRank: 'F',
    biomeTags: ['ancient_woodland', 'temperate_highland'],
    defaultPrimaryDyeId: 'dye_crimson_flannel_wool',
    defaultSecondaryDyeId: 'dye_charcoal_check_yoke',
    defaultPrimaryHex: 0x8f2d2a,
    defaultSecondaryHex: 0x33373d,
    bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
    preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
    requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'half_orc', 'lumberjack_shirt'],
    voxelSizeMeters: 0.028,
    boundsHalfW: 0.31,
    boundsHalfD: 0.25,
    boundsHeight: 0.62,
    declaredPrimitives: 54,
    declaredVertices: 2780,
    sculptFn: sculptHalforcLumberjackFlannel,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'lumberjack_flannel_tails',
      stiffness: 0.48,
      damping: 0.34,
      windScale: 0.72,
      collisionRadius: 0.16,
      maxSwingDeg: 34,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '红绒格衫',
      secondaryZoneLabel: '炭黑垫肩',
    },
  },
  {
    id: 'c11_wda_horc_porter_wide_girdle',
    name: '驮队力夫腰封',
    nameEn: 'Caravan Porter Wide Oxhide Lumbar Girdle',
    lore: '商道半兽人力夫护腰用的宽幅双排扣厚牛皮腰封，下垂四片防磨帆布护胯片并铆铸铁挂钩以便拴绳背货。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.036,
    polityId: 'neutral_steppe_nomad_khanate',
    raceTag: 'race_half_orc',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['steppe_grassland', 'temperate_highland'],
    defaultPrimaryDyeId: 'dye_harness_oxhide_tan',
    defaultSecondaryDyeId: 'dye_porter_canvas_skirt',
    defaultPrimaryHex: 0x7a4e2d,
    defaultSecondaryHex: 0xb5a482,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R', 'FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'half_orc', 'porter_girdle'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.29,
    boundsHalfD: 0.24,
    boundsHeight: 0.44,
    declaredPrimitives: 46,
    declaredVertices: 2040,
    sculptFn: sculptHalforcPorterWideGirdle,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'porter_girdle_hip_flaps',
      stiffness: 0.54,
      damping: 0.38,
      windScale: 0.64,
      collisionRadius: 0.15,
      maxSwingDeg: 32,
      materialFinish: 'oiled_leather_matte',
      primaryZoneLabel: '厚革腰封',
      secondaryZoneLabel: '帆布护胯',
    },
  },
  {
    id: 'c11_wda_horc_snowfield_puttee_pants',
    name: '雪原厚绑腿裤',
    nameEn: 'Snowfield Quilted Puttee Winter Trousers',
    lore: '雪原行军穿的夹棉厚呢宽松长裤，小腿密实交叉缠绕防雪羊毛绑腿带并扣铁齿攀冰绊，踏雪涉冰干爽保暖。',
    slot: 'lower_outfit',
    shellLayer: 2,
    shellOffsetMeters: 0.028,
    polityId: 'marches_ironthorn',
    raceTag: 'race_half_orc',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['subarctic_tundra', 'temperate_highland'],
    defaultPrimaryDyeId: 'dye_tundra_charcoal_wool',
    defaultSecondaryDyeId: 'dye_hemp_puttee_wrap',
    defaultPrimaryHex: 0x434a52,
    defaultSecondaryHex: 0xa89674,
    bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
    preserveMask: ['FOOT_L', 'FOOT_R'],
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    incompatibleTags: [],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'half_orc', 'puttee_trousers'],
    voxelSizeMeters: 0.026,
    boundsHalfW: 0.29,
    boundsHalfD: 0.24,
    boundsHeight: 0.52,
    declaredPrimitives: 54,
    declaredVertices: 2480,
    sculptFn: sculptHalforcSnowfieldPutteePants,
    clothSpec: {
      partArchetype: 'pleated_skirt_hem',
      anchorBone: 'pelvis_back',
      clothZone: 'snowfield_quilted_thigh_folds',
      stiffness: 0.60,
      damping: 0.44,
      windScale: 0.48,
      collisionRadius: 0.15,
      maxSwingDeg: 24,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '夹棉裤腿',
      secondaryZoneLabel: '交叉绑腿',
    },
  },
  {
    id: 'c11_wda_horc_ironthorn_wind_hood',
    name: '铁荆巡山风帽',
    nameEn: 'Ironthorn Frontier Storm-Guard Wind Hood',
    lore: '边关哨所配发的覆肩防风厚毡兜帽，下缘延伸护住锁骨与后颈并扣黑铁挡风绊，暴雪扑面仍留清晰视野。',
    slot: 'headwear_hat',
    shellLayer: 3,
    shellOffsetMeters: 0.030,
    polityId: 'marches_ironthorn',
    raceTag: 'race_half_orc',
    rarityTier: 1,
    guildRank: 'E',
    biomeTags: ['subarctic_tundra', 'steppe_grassland'],
    defaultPrimaryDyeId: 'dye_ironthorn_pine_felt',
    defaultSecondaryDyeId: 'dye_rust_border_capelet',
    defaultPrimaryHex: 0x3b4d43,
    defaultSecondaryHex: 0x8c5239,
    bodyMask: ['NECK'],
    preserveMask: ['CHEST', 'HAND_L', 'HAND_R'],
    requiredBones: ['head', 'neck'],
    incompatibleTags: ['full_enclosed_greathelm'],
    tags: ['wardrobe', 'c11_civilian', 'route_c_v2', 'half_orc', 'wind_hood'],
    voxelSizeMeters: 0.024,
    boundsHalfW: 0.24,
    boundsHalfD: 0.24,
    boundsHeight: 0.40,
    declaredPrimitives: 44,
    declaredVertices: 1920,
    sculptFn: sculptHalforcIronthornWindHood,
    clothSpec: {
      partArchetype: 'scarf_sash',
      anchorBone: 'neck_base',
      clothZone: 'ironthorn_hood_shoulder_cowl',
      stiffness: 0.46,
      damping: 0.34,
      windScale: 0.76,
      collisionRadius: 0.13,
      maxSwingDeg: 34,
      materialFinish: 'woven_wool_matte',
      primaryZoneLabel: '防风毡帽',
      secondaryZoneLabel: '覆肩护领',
    },
  },
];
