// src/registry/PolymorphicBaseClasses.js
// Unified Polymorphic Base-Class Hierarchy & Content Registry for Chronicles of the Cinder Crown (《烬冠之门》)
// Connects Races, Classes/Subclasses, Spells, Natural Biomes, Multi-Story Architecture,Polity Nations,
// Logical Settlement Urban Planners, Micro-Voxel Building Archetypes, 3D Creature Sculpts,
// Faction Territory/Patrol AI, Dungeon Puzzles, and Multi-Stage Interlocking Quest Graphs into one cohesive open world.

export class PolymorphicEntityBase {
  constructor(config = {}) {
    if (!config.id) {
      throw new Error(`[PolymorphicEntityBase] Missing required id on ${this.constructor.name}`);
    }
    this.id = String(config.id);
    this.name = String(config.name || config.nameZh || config.id);
    this.nameEn = String(config.nameEn || '');
    this.tags = Array.isArray(config.tags) ? [...config.tags] : [];
    this.icon = String(config.icon || 'icon_crown');
    this.lore = String(config.lore || config.description || '');
  }

  hasTag(tag) {
    return this.tags.includes(tag);
  }
}

/**
 * 1. Playable & NPC Race / Subrace Polymorphic Base Class
 * Drives D&D 5e stat modifiers, innate traits/spells, dialogue [种族] tags, and 3D micro-voxel head/body morphs.
 */
export class RaceAndSubraceBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.parentRaceId = config.parentRaceId || this.id;
    this.abilityBonuses = { ...(config.abilityBonuses || {}) }; // e.g. { STR: 2, CHA: 1 }
    this.moveSpeed = Number(config.moveSpeed ?? 9.0);
    this.darkvision = Number(config.darkvision ?? 0);
    this.resistances = Array.isArray(config.resistances) ? [...config.resistances] : [];
    this.innateActions = Array.isArray(config.innateActions) ? [...config.innateActions] : [];
    this.passiveTraits = Array.isArray(config.passiveTraits) ? [...config.passiveTraits] : [];
    this.dialogueTag = config.dialogueTag || `[${this.name}]`;
    this.subraces = Array.isArray(config.subraces) ? [...config.subraces] : [];

    // 3D Micro-Voxel Anatomical Morph Descriptor consumed by CharacterMicroSculptor3D & CreatureAndMonsterSculpts
    this.voxelMorph = {
      heightScale: 1.0,
      widthScale: 1.0,
      skinHex: 0xd9a982,
      hairHex: 0x3b2c20,
      eyeHex: 0x2b3a4a,
      earType: 'human',     // 'human' | 'elf_long' | 'drow_long' | 'gnomish' | 'fin'
      hornType: 'none',     // 'none' | 'tiefling_swept' | 'tiefling_ram' | 'dragon_crest'
      snoutType: 'none',    // 'none' | 'dragonborn' | 'orc_tusks'
      beardType: 'none',    // 'none' | 'dwarf_braided' | 'sage'
      auraType: 'none',     // 'none' | 'aasimar_halo' | 'gith_psionic' | 'spore_glow'
      ...(config.voxelMorph || {})
    };
  }

  applyToCharacter(characterSheet, subraceId = null) {
    const sub = this.subraces.find((s) => s.id === subraceId) || null;
    const bonuses = { ...this.abilityBonuses, ...(sub?.abilityBonuses || {}) };
    for (const [ab, delta] of Object.entries(bonuses)) {
      if (characterSheet.abilities && typeof characterSheet.abilities[ab] === 'number') {
        characterSheet.abilities[ab] += Number(delta);
      }
    }
    characterSheet.baseMoveSpeed = sub?.moveSpeed ?? this.moveSpeed;
    characterSheet.moveRemaining = characterSheet.baseMoveSpeed;
    characterSheet.darkvision = Math.max(characterSheet.darkvision || 0, sub?.darkvision ?? this.darkvision);
    characterSheet.dialogueTags = Array.from(
      new Set([...(characterSheet.dialogueTags || []), this.dialogueTag, ...(sub?.dialogueTag ? [sub.dialogueTag] : [])])
    );
    for (const res of [...this.resistances, ...(sub?.resistances || [])]) {
      if (!characterSheet.resistances.includes(res)) characterSheet.resistances.push(res);
    }
    for (const act of [...this.innateActions, ...(sub?.innateActions || [])]) {
      if (!characterSheet.knownActions.includes(act)) characterSheet.knownActions.push(act);
    }
    characterSheet.voxelMorph = {
      ...this.voxelMorph,
      ...(sub?.voxelMorph || {})
    };
    return characterSheet;
  }
}

/**
 * 2. D&D 5e Class & Subclass Polymorphic Base Class
 * Drives hit dice, saving throws, class resources (Ki, Rage, Channel Divinity, Bardic Inspiration, Sorcery Points, Wild Shape),
 * and level 1-6 feature progression.
 */
export class ClassAndSubclassBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.hitDie = Number(config.hitDie ?? 8);
    this.primaryAbility = config.primaryAbility || 'STR';
    this.spellcastingAbility = config.spellcastingAbility || null;
    this.casterProgression = config.casterProgression || 'none'; // 'full' | 'half' | 'pact' | 'none'
    this.savingThrows = Array.isArray(config.savingThrows) ? [...config.savingThrows] : ['STR', 'CON'];
    this.defaultSkills = Array.isArray(config.defaultSkills) ? [...config.defaultSkills] : ['察觉', '运动'];
    this.baseAC = Number(config.baseAC ?? 14);
    this.resourceKey = config.resourceKey || null; // e.g. 'rageCharges', 'kiPoints', 'bardicInspiration', 'layOnHands', 'wildShape', 'sorceryPoints'
    this.resourceName = config.resourceName || '';
    this.startingActions = Array.isArray(config.startingActions) ? [...config.startingActions] : [];
    this.levelUnlocks = { ...(config.levelUnlocks || {}) }; // { 2: [...], 3: [...], 5: [...] }
    this.subclasses = Array.isArray(config.subclasses) ? [...config.subclasses] : [];
    this.equipmentLoadout = config.equipmentLoadout || {};
  }

  getUnlockedActionsForLevel(level = 1, subclassId = null) {
    const out = [...this.startingActions];
    for (let lv = 1; lv <= level; lv++) {
      if (Array.isArray(this.levelUnlocks[lv])) {
        out.push(...this.levelUnlocks[lv]);
      }
    }
    const sub = this.subclasses.find((s) => s.id === subclassId) || this.subclasses[0];
    if (sub && sub.levelUnlocks) {
      for (let lv = 1; lv <= level; lv++) {
        if (Array.isArray(sub.levelUnlocks[lv])) {
          out.push(...sub.levelUnlocks[lv]);
        }
      }
    }
    return Array.from(new Set(out));
  }
}

/**
 * 3. Natural Biome & Geological Wonder Polymorphic Base Class
 * Procedurally modulates terrain elevation, micro-voxel strata palettes, flora scatter, and landmark formations.
 */
export class BiomeAndLandformBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.biomeKey = config.biomeKey || this.id;
    this.elevationRange = config.elevationRange || [2.5, 14.0];
    this.moistureRange = config.moistureRange || [0.3, 0.7];
    this.temperatureRange = config.temperatureRange || [0.3, 0.7];
    this.topTurfPalette = config.topTurfPalette || [0x5c8a28, 0x4d7c0f, 0x65a30d];
    this.subSoilPalette = config.subSoilPalette || [0x5c4033, 0x4e3629];
    this.cliffStrataPalette = config.cliffStrataPalette || [0x6e6a63, 0x57534e, 0x78716c];
    this.weatherPreference = config.weatherPreference || 'clear_autumn';
    this.ambientMood = config.ambientMood || 'explore';
    this.floraTypes = Array.isArray(config.floraTypes) ? [...config.floraTypes] : [];
    this.sampleElevationFn = typeof config.sampleElevationFn === 'function' ? config.sampleElevationFn : null;
    this.stampWonderFn = typeof config.stampWonderFn === 'function' ? config.stampWonderFn : null;
  }

  sampleElevationDelta(wx, wz, noise) {
    if (this.sampleElevationFn) {
      return this.sampleElevationFn(wx, wz, noise);
    }
    return 0;
  }

  stampGeologicalWonder(painter, wx, wy, wz, variantSeed = 0) {
    if (this.stampWonderFn) {
      this.stampWonderFn(painter, wx, wy, wz, variantSeed);
    }
  }
}

/**
 * 4. Multi-Story Architectural Complex & Settlement Polymorphic Base Class
 * Defines 3D world placement, multi-elevation walkable floors/stairs/ladders, micro-voxel stamper, interior point lights, and resident NPCs.
 */
export class ArchitecturalComplexBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.category = config.category || 'settlement'; // 'town' | 'stronghold' | 'sacred' | 'dungeon' | 'hamlet'
    this.factionId = config.factionId || 'wayfarer_guild';
    this.biomeKey = config.biomeKey || 'river_gorge';
    this.worldPos = config.worldPos || { x: 0, y: 6.0, z: 0 };
    this.footprintRadius = Number(config.footprintRadius ?? 36);
    this.discoveredOnStart = Boolean(config.discoveredOnStart ?? false);
    this.hiddenUntilQuestFlag = config.hiddenUntilQuestFlag || null;
    this.floors = Array.isArray(config.floors) ? [...config.floors] : []; // [{ minX, maxX, minZ, maxZ, y, label }]
    this.stairsAndLadders = Array.isArray(config.stairsAndLadders) ? [...config.stairsAndLadders] : [];
    this.npcs = Array.isArray(config.npcs) ? [...config.npcs] : [];
    this.encounters = Array.isArray(config.encounters) ? [...config.encounters] : [];
    this.props = Array.isArray(config.props) ? [...config.props] : [];
    this.buildVoxelsFn = typeof config.buildVoxelsFn === 'function' ? config.buildVoxelsFn : null;
    this.buildThreeGroupFn = typeof config.buildThreeGroupFn === 'function' ? config.buildThreeGroupFn : null;
  }

  stampIntoPainter(painter, variantSeed = 0) {
    if (this.buildVoxelsFn) {
      this.buildVoxelsFn(painter, this.worldPos, variantSeed);
    }
  }

  buildStandaloneThreeGroup(materials, variantSeed = 0) {
    if (this.buildThreeGroupFn) {
      return this.buildThreeGroupFn(materials, variantSeed, this.worldPos);
    }
    return null;
  }

  queryWalkableFloorY(wx, wz) {
    let bestY = null;
    for (const fl of this.floors) {
      if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
        if (bestY === null || fl.y > bestY) bestY = fl.y;
      }
    }
    return bestY;
  }
}

/**
 * 5. Articulated 3D Micro-Voxel Creature / Monster / Boss Sculpt Polymorphic Base Class
 */
export class ArticulatedCreatureSculptBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.rigCategory = config.rigCategory || 'biped'; // 'biped' | 'quadruped' | 'arachnid' | 'floating' | 'colossus'
    this.voxelSize = Number(config.voxelSize ?? 0.085);
    this.combatStats = {
      level: 3,
      maxHp: 26,
      ac: 14,
      speed: 9.0,
      abilities: { STR: 14, DEX: 13, CON: 14, INT: 10, WIS: 12, CHA: 10 },
      actions: ['basic_melee'],
      xpReward: 120,
      ...(config.combatStats || {})
    };
    this.buildRigFn = typeof config.buildRigFn === 'function' ? config.buildRigFn : null;
    this.animateRigFn = typeof config.animateRigFn === 'function' ? config.animateRigFn : null;
  }

  buildThreeRig(materials, variantSeed = 0) {
    if (this.buildRigFn) {
      return this.buildRigFn(materials, this.voxelSize, variantSeed);
    }
    return null;
  }

  animateThreeRig(rigGroup, animState = 'idle', elapsed = 0, dt = 0.016) {
    if (this.animateRigFn) {
      this.animateRigFn(rigGroup, animState, elapsed, dt);
    }
  }
}

/**
 * 6. Faction Territory, Patrol Caravan & Diplomacy Polymorphic Base Class
 */
export class FactionTerritoryBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.bannerColorHex = config.bannerColorHex ?? 0xc5a059;
    this.capitalSettlementId = config.capitalSettlementId || 'anchor_mill_gorge';
    this.controlledSettlementIds = Array.isArray(config.controlledSettlementIds) ? [...config.controlledSettlementIds] : [];
    this.territoryCenters = Array.isArray(config.territoryCenters) ? [...config.territoryCenters] : []; // [{ x, z, radius }]
    this.initialStanding = Number(config.initialStanding ?? 10);
    this.allies = Array.isArray(config.allies) ? [...config.allies] : [];
    this.rivals = Array.isArray(config.rivals) ? [...config.rivals] : [];
    this.patrolRoutes = Array.isArray(config.patrolRoutes) ? [...config.patrolRoutes] : []; // [{ id, label, waypoints:[{x,z}], archetype, unitCount }]
    this.rankRewards = Array.isArray(config.rankRewards) ? [...config.rankRewards] : []; // unlocked at standing >= 25, 50, 75
    this.philosophy = String(config.philosophy || this.lore);
  }

  containsWorldPoint(wx, wz) {
    for (const tc of this.territoryCenters) {
      if (Math.hypot(wx - tc.x, wz - tc.z) <= (tc.radius || 80)) return true;
    }
    return false;
  }
}

/**
 * 7. Multi-Stage Branching Quest Chain Graph Polymorphic Base Class
 * Connects multi-settlement stages, D&D 5e skill/race/class/faction checks, world mutations, cross-quest unlocks, and Deduction Exhibits.
 */
export class QuestChainGraphBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.regionId = config.regionId || 'anchor_mill_gorge';
    this.factionId = config.factionId || null;
    this.recommendedLevel = Number(config.recommendedLevel ?? 2);
    this.prerequisiteFlags = Array.isArray(config.prerequisiteFlags) ? [...config.prerequisiteFlags] : [];
    this.linkedQuestIds = Array.isArray(config.linkedQuestIds) ? [...config.linkedQuestIds] : [];
    this.yieldsExhibitIds = Array.isArray(config.yieldsExhibitIds) ? [...config.yieldsExhibitIds] : [];
    this.startStageId = config.startStageId || (config.stages?.[0]?.id ?? 'stage_1');
    this.stages = Array.isArray(config.stages) ? [...config.stages] : [];
  }

  getStage(stageId) {
    return this.stages.find((s) => s.id === stageId) || null;
  }
}

/* ============================================================================
 * V11 Expansion: Multi-Tier Polity Nations, Logical Urban Layout Planners &
 * High-Precision Micro-Voxel Architectural Building Polymorphic Base Classes
 * ========================================================================== */

export const PROSPERITY_STATES = Object.freeze({
  RUINED: 'ruined',
  WEATHERED: 'weathered',
  FLOURISHING: 'flourishing',
  PROSPEROUS: 'prosperous',
});

export const PROSPERITY_STATE_ORDER = Object.freeze([
  PROSPERITY_STATES.RUINED,
  PROSPERITY_STATES.WEATHERED,
  PROSPERITY_STATES.FLOURISHING,
  PROSPERITY_STATES.PROSPEROUS,
]);

export function normalizeProsperityState(stateOrRank) {
  if (typeof stateOrRank === 'number' && Number.isFinite(stateOrRank)) {
    const idx = Math.max(0, Math.min(PROSPERITY_STATE_ORDER.length - 1, Math.round(stateOrRank)));
    return PROSPERITY_STATE_ORDER[idx];
  }
  const key = String(stateOrRank || '').toLowerCase().trim();
  if (PROSPERITY_STATE_ORDER.includes(key)) {
    return key;
  }
  return PROSPERITY_STATES.FLOURISHING;
}

export function getProsperityRank(state) {
  const norm = normalizeProsperityState(state);
  return PROSPERITY_STATE_ORDER.indexOf(norm);
}

export function shiftProsperityState(currentState, delta = 1) {
  const rank = getProsperityRank(currentState);
  const nextRank = Math.max(0, Math.min(PROSPERITY_STATE_ORDER.length - 1, rank + Math.trunc(Number(delta) || 0)));
  return PROSPERITY_STATE_ORDER[nextRank];
}

function _hashInt3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function _darkenRgbHex(hex, factor = 0.75) {
  const r = Math.max(2, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(2, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(2, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

/**
 * 8. Polity & Nation Archetype Polymorphic Base Class
 * Defines heraldic crest colors, dominant architectural material palette, roof pitch & gable style,
 * fortification doctrine, fiscal tax rates, and military legion organization.
 */
export class PolityNationArchetype extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.governmentType = config.governmentType || 'feudal_monarchy';
    this.linkedFactionId = config.linkedFactionId || 'wayfarer_guild';
    this.dominantRaces = Array.isArray(config.dominantRaces) ? [...config.dominantRaces] : ['human'];
    this.preferredBiomes = Array.isArray(config.preferredBiomes) ? [...config.preferredBiomes] : ['highland_meadow'];
    this.regionQuadrant = config.regionQuadrant || 'south_central';

    this.heraldry = {
      primaryHex: 0x1d4ed8,
      secondaryHex: 0x1e3a8a,
      emblemHex: 0xfbbf24,
      trimHex: 0xf59e0b,
      poleHex: 0x3b2618,
      emblemMotif: 'griffin_crown',
      bannerAspect: 'tall_vertical',
      ...(config.heraldry || {}),
    };

    this.materialPalette = {
      foundationStone: 0x6b655c,
      foundationTrim: 0x8f877b,
      wallPrimary: 0xe6dbc4,
      wallSecondary: 0xd6c8ae,
      wallQuoin: 0x8a8275,
      timberFrame: 0x3d2718,
      timberPlank: 0x6e492d,
      roofPrimary: 0x9c452b,
      roofSecondary: 0x7a5b43,
      roofRidge: 0x3b2618,
      metalPrimary: 0x475569,
      metalAccent: 0xd9a441,
      windowGlow: 0xffb84d,
      sanctumGlow: 0x5ce1ff,
      cobblePrimary: 0x7c7468,
      cobbleSecondary: 0x686055,
      mossHex: 0x4f6d2a,
      vineHex: 0x365c24,
      flowerPalette: [0xf43f5e, 0xfbbf24, 0x38bdf8, 0xf8fafc],
      charredTimber: 0x1e1916,
      rubbleStone: 0x5c564e,
      emberGlow: 0xff5917,
      eerieGlow: 0x2dd4bf,
      ...(config.materialPalette || {}),
    };

    this.roofStyle = {
      pitchRatio: 0.72,
      profileType: 'tudor_steep', // 'tudor_steep' | 'dwarven_stepped_gable' | 'elven_double_curve' | 'ironthorn_bastion_pitched'
      overhangM: 0.5,
      gableStyle: 'half_timbered',
      hasSteppedGables: false,
      hasDoubleCurve: false,
      hasDormers: true,
      finialStyle: 'wrought_spire',
      ...(config.roofStyle || {}),
    };

    this.fortificationStyle = {
      wallThicknessM: 2.5,
      parapetHeightM: 5.5,
      merlonStyle: 'crenellated_coped', // 'crenellated_coped' | 'dwarven_battered_brass' | 'elven_arched_colonnade' | 'ironthorn_spiked_angular'
      towerShape: 'cylindrical_conical', // 'cylindrical_conical' | 'octagonal_stepped' | 'fluted_spire' | 'angular_bastion'
      hasPortcullis: true,
      hasMachicolations: true,
      outerBarrierType: 'ashlar_curtain',
      ...(config.fortificationStyle || {}),
    };

    this.taxPolicy = {
      baseTaxRate: 0.12,
      tariffRate: 0.08,
      guildTitheRate: 0.04,
      rebuildInvestmentPerTierGold: 450,
      ...(config.taxPolicy || {}),
    };

    this.legionOrganization = {
      legionName: '王冠近卫军团',
      standardCohortSize: 24,
      frontlineUnit: 'heavy_footman',
      rangedUnit: 'crossbow_marksman',
      eliteUnit: 'griffin_paladin',
      siegeSpecialty: 'trebuchet_battery',
      watchCadenceM: 18,
      ...(config.legionOrganization || {}),
    };
  }

  resolveMaterialPalette(prosperityState = PROSPERITY_STATES.FLOURISHING) {
    const state = normalizeProsperityState(prosperityState);
    const base = this.materialPalette;
    if (state === PROSPERITY_STATES.PROSPEROUS) {
      return {
        ...base,
        bannerPrimary: this.heraldry.primaryHex,
        bannerSecondary: this.heraldry.secondaryHex,
        bannerEmblem: this.heraldry.emblemHex,
        fountainGlow: 0x63f5ff,
        windowActiveProb: 1.0,
      };
    }
    if (state === PROSPERITY_STATES.WEATHERED) {
      return {
        ...base,
        wallPrimary: _darkenRgbHex(base.wallPrimary, 0.88),
        wallSecondary: _darkenRgbHex(base.wallSecondary, 0.85),
        roofPrimary: _darkenRgbHex(base.roofPrimary, 0.86),
        bannerPrimary: _darkenRgbHex(this.heraldry.primaryHex, 0.76),
        bannerSecondary: _darkenRgbHex(this.heraldry.secondaryHex, 0.76),
        bannerEmblem: _darkenRgbHex(this.heraldry.emblemHex, 0.80),
        fountainGlow: 0x3b8296,
        windowActiveProb: 0.65,
      };
    }
    if (state === PROSPERITY_STATES.RUINED) {
      return {
        ...base,
        wallPrimary: _darkenRgbHex(base.wallPrimary, 0.68),
        wallSecondary: _darkenRgbHex(base.wallSecondary, 0.64),
        roofPrimary: _darkenRgbHex(base.roofPrimary, 0.58),
        roofSecondary: _darkenRgbHex(base.roofSecondary, 0.55),
        bannerPrimary: _darkenRgbHex(this.heraldry.primaryHex, 0.48),
        bannerSecondary: _darkenRgbHex(this.heraldry.secondaryHex, 0.48),
        bannerEmblem: _darkenRgbHex(this.heraldry.emblemHex, 0.52),
        windowGlow: base.emberGlow,
        fountainGlow: base.eerieGlow,
        windowActiveProb: 0.25,
      };
    }
    return {
      ...base,
      bannerPrimary: this.heraldry.primaryHex,
      bannerSecondary: this.heraldry.secondaryHex,
      bannerEmblem: this.heraldry.emblemHex,
      fountainGlow: 0x4fd1e8,
      windowActiveProb: 0.9,
    };
  }

  computeTaxAndTariffRevenue(settlementTier = 1, prosperityState = PROSPERITY_STATES.FLOURISHING, basePopulation = 80) {
    const rank = getProsperityRank(prosperityState);
    const multByRank = [0.0, 0.52, 1.0, 1.48];
    const mult = multByRank[rank] ?? 1.0;
    const pop = Math.round(basePopulation * Math.pow(1.65, Math.max(0, settlementTier - 1)) * (0.25 + 0.35 * rank));
    const grossOutput = pop * (6 + settlementTier * 3.5);
    const directTax = Math.round(grossOutput * this.taxPolicy.baseTaxRate * mult);
    const tradeTariff = Math.round(grossOutput * this.taxPolicy.tariffRate * mult);
    return {
      populationEstimate: pop,
      taxRate: this.taxPolicy.baseTaxRate,
      tariffRate: this.taxPolicy.tariffRate,
      directTaxGold: directTax,
      tradeTariffGold: tradeTariff,
      totalSeasonalRevenueGold: directTax + tradeTariff,
      rebuildCostToNextRankGold: rank < 3 ? Math.round(this.taxPolicy.rebuildInvestmentPerTierGold * settlementTier * (1 + (2 - rank) * 0.35)) : 0,
    };
  }

  computeLegionGarrison(settlementType = 'village', settlementTier = 1, prosperityState = PROSPERITY_STATES.FLOURISHING) {
    const rank = getProsperityRank(prosperityState);
    const roleFactorMap = {
      village: 0.25,
      outpost_camp: 0.85,
      military_barracks: 1.65,
      market_town: 0.95,
      grand_city: 2.35,
      border_citadel: 3.1,
    };
    const roleFactor = roleFactorMap[settlementType] ?? 1.0;
    const readinessMult = [0.18, 0.72, 1.0, 1.25][rank] ?? 1.0;
    const totalTroops = Math.max(
      rank === 0 ? 0 : 4,
      Math.round(this.legionOrganization.standardCohortSize * roleFactor * (0.75 + settlementTier * 0.25) * readinessMult)
    );
    return {
      legionName: this.legionOrganization.legionName,
      totalTroops,
      frontlineCount: Math.round(totalTroops * 0.52),
      rangedCount: Math.round(totalTroops * 0.32),
      eliteCount: Math.max(0, totalTroops - Math.round(totalTroops * 0.52) - Math.round(totalTroops * 0.32)),
      frontlineUnit: this.legionOrganization.frontlineUnit,
      rangedUnit: this.legionOrganization.rangedUnit,
      eliteUnit: this.legionOrganization.eliteUnit,
      readinessState: normalizeProsperityState(prosperityState),
    };
  }
}

/**
 * 9. Settlement Urban & Defensive Layout Planner Polymorphic Base Class
 * Enforces medieval urban topology & military engineering discipline:
 *   1. Central Civic Plaza / Citadel Keep Core (`planCoreZone`)
 *   2. Orthogonal Cross / Concentric Ring Thoroughfares (`planStreetNetwork`)
 *   3. Non-Overlapping Functional District Parcels (`planFunctionalDistrictLots`)
 *   4. Main-Road-Aligned Perimeter Walls / Chevaux-de-Frise & Unobstructed Gatehouses (`planPerimeterDefensesAndGates`)
 */
export class SettlementLayoutPlannerBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.settlementType = config.settlementType || 'village';
    this.tier = Number(config.tier ?? 1);
    this.footprintRadius = Number(config.footprintRadius ?? 24);
    this.concentricRings = Number(config.concentricRings ?? 1);
    this.gateDirections = Array.isArray(config.gateDirections) ? [...config.gateDirections] : ['+z'];
    this.mainStreetWidthM = Number(config.mainStreetWidthM ?? 4.5);
    this.minParcelClearanceM = Number(config.minParcelClearanceM ?? 1.0);
  }

  static boxesOverlap2D(a, b, padding = 0) {
    return (
      a.minX - padding < b.maxX &&
      a.maxX + padding > b.minX &&
      a.minZ - padding < b.maxZ &&
      a.maxZ + padding > b.minZ
    );
  }

  createPlanningContext(polity, prosperityState, seedString, options = {}) {
    return {
      plannerId: this.id,
      settlementType: this.settlementType,
      tier: this.tier,
      polity,
      polityId: polity?.id || 'kingdom_morningstar',
      prosperityState: normalizeProsperityState(prosperityState),
      prosperityRank: getProsperityRank(prosperityState),
      seedString: String(seedString || 'default-seed'),
      footprintRadius: Number(options.footprintRadius ?? this.footprintRadius),
      gateDirections: Array.isArray(options.gateDirections) ? [...options.gateDirections] : [...this.gateDirections],
      mainStreetWidthM: Number(options.mainStreetWidthM ?? this.mainStreetWidthM),
      minParcelClearanceM: Number(options.minParcelClearanceM ?? this.minParcelClearanceM),
      coreZone: null,
      terraces: [],
      streets: [],
      roadCorridors: [],
      gateCorridors: [],
      reservedZones: [],
      lots: [],
      defenses: [],
      decorProps: [],
      walkableFloors: [],
      stairsAndRamps: [],
    };
  }

  reserveCorridor(ctx, box, kind = 'road') {
    const normBox = {
      id: box.id || `${kind}_${ctx.roadCorridors.length + ctx.gateCorridors.length}`,
      kind,
      minX: Math.min(box.minX, box.maxX),
      maxX: Math.max(box.minX, box.maxX),
      minZ: Math.min(box.minZ, box.maxZ),
      maxZ: Math.max(box.minZ, box.maxZ),
      y: Number(box.y ?? 0),
      direction: box.direction || null,
    };
    if (kind === 'gate') {
      ctx.gateCorridors.push(normBox);
    } else if (kind === 'road') {
      ctx.roadCorridors.push(normBox);
    } else {
      ctx.reservedZones.push(normBox);
    }
    return normBox;
  }

  canPlaceParcel(ctx, candidateBox, options = {}) {
    const pad = Number(options.clearance ?? ctx.minParcelClearanceM);
    const ignoreCore = Boolean(options.allowInsideCore);
    const box = {
      minX: Math.min(candidateBox.minX, candidateBox.maxX),
      maxX: Math.max(candidateBox.minX, candidateBox.maxX),
      minZ: Math.min(candidateBox.minZ, candidateBox.maxZ),
      maxZ: Math.max(candidateBox.minZ, candidateBox.maxZ),
    };

    for (const gate of ctx.gateCorridors) {
      if (SettlementLayoutPlannerBase.boxesOverlap2D(box, gate, 0.35)) {
        return false;
      }
    }
    for (const road of ctx.roadCorridors) {
      if (SettlementLayoutPlannerBase.boxesOverlap2D(box, road, 0.25)) {
        return false;
      }
    }
    if (!ignoreCore) {
      for (const res of ctx.reservedZones) {
        if (SettlementLayoutPlannerBase.boxesOverlap2D(box, res, 0.25)) {
          return false;
        }
      }
    }
    for (const existing of ctx.lots) {
      if (SettlementLayoutPlannerBase.boxesOverlap2D(box, existing, pad)) {
        return false;
      }
    }
    return true;
  }

  allocateParcel(ctx, parcelSpec, options = {}) {
    const cx = (parcelSpec.minX + parcelSpec.maxX) * 0.5;
    const cz = (parcelSpec.minZ + parcelSpec.maxZ) * 0.5;
    const hw = Math.abs(parcelSpec.maxX - parcelSpec.minX) * 0.5;
    const hd = Math.abs(parcelSpec.maxZ - parcelSpec.minZ) * 0.5;

    const scales = [1.0, 0.9, 0.8];
    const nudges = [
      [0, 0],
      [0.75, 0], [-0.75, 0], [0, 0.75], [0, -0.75],
      [1.25, 1.25], [-1.25, 1.25], [1.25, -1.25], [-1.25, -1.25],
    ];

    for (const sc of scales) {
      const shw = Math.max(1.5, Math.round(hw * sc * 4) / 4);
      const shd = Math.max(1.5, Math.round(hd * sc * 4) / 4);
      for (const [nx, nz] of nudges) {
        const cand = {
          ...parcelSpec,
          minX: cx + nx - shw,
          maxX: cx + nx + shw,
          minZ: cz + nz - shd,
          maxZ: cz + nz + shd,
        };
        if (this.canPlaceParcel(ctx, cand, options)) {
          cand.id = cand.id || `lot_${ctx.lots.length + 1}`;
          cand.width = cand.maxX - cand.minX;
          cand.depth = cand.maxZ - cand.minZ;
          cand.centerX = (cand.minX + cand.maxX) * 0.5;
          cand.centerZ = (cand.minZ + cand.maxZ) * 0.5;
          cand.elevationY = Number(cand.elevationY ?? 0);
          ctx.lots.push(cand);
          return cand;
        }
      }
    }
    return null;
  }

  // Overridden by concrete settlement-tier layout planners:
  planCoreZone(_ctx) {}
  planStreetNetwork(_ctx) {}
  planFunctionalDistrictLots(_ctx) {}
  planPerimeterDefensesAndGates(_ctx) {}
  planProsperityDecorAndDecayDebris(_ctx) {}

  generateLayout(polity, prosperityState = PROSPERITY_STATES.FLOURISHING, seedString = 'default-seed', options = {}) {
    const ctx = this.createPlanningContext(polity, prosperityState, seedString, options);
    this.planCoreZone(ctx);
    this.planStreetNetwork(ctx);
    this.planFunctionalDistrictLots(ctx);
    this.planPerimeterDefensesAndGates(ctx);
    this.planProsperityDecorAndDecayDebris(ctx);

    const validation = this.validateLayoutIntegrity(ctx);
    return {
      plannerId: this.id,
      settlementType: ctx.settlementType,
      tier: ctx.tier,
      polityId: ctx.polityId,
      prosperityState: ctx.prosperityState,
      prosperityRank: ctx.prosperityRank,
      footprintRadius: ctx.footprintRadius,
      gateDirections: ctx.gateDirections,
      coreZone: ctx.coreZone,
      terraces: ctx.terraces,
      streets: ctx.streets,
      roadCorridors: ctx.roadCorridors,
      gateCorridors: ctx.gateCorridors,
      lots: ctx.lots,
      defenses: ctx.defenses,
      decorProps: ctx.decorProps,
      walkableFloors: ctx.walkableFloors,
      stairsAndRamps: ctx.stairsAndRamps,
      validation,
    };
  }

  validateLayoutIntegrity(planOrCtx) {
    const lots = planOrCtx.lots || [];
    const gates = planOrCtx.gateCorridors || [];
    const roads = planOrCtx.roadCorridors || [];
    const defenses = planOrCtx.defenses || [];

    let buildingOverlapCount = 0;
    let gateObstructionCount = 0;
    let roadIntrusionCount = 0;
    const overlapPairs = [];

    for (let i = 0; i < lots.length; i++) {
      const a = lots[i];
      for (let j = i + 1; j < lots.length; j++) {
        const b = lots[j];
        if (SettlementLayoutPlannerBase.boxesOverlap2D(a, b, -0.02)) {
          buildingOverlapCount++;
          overlapPairs.push(`${a.id}<->${b.id}`);
        }
      }
      for (const gate of gates) {
        if (SettlementLayoutPlannerBase.boxesOverlap2D(a, gate, -0.05)) {
          gateObstructionCount++;
        }
      }
      for (const road of roads) {
        if (!a.allowRoadTouch && SettlementLayoutPlannerBase.boxesOverlap2D(a, road, -0.05)) {
          roadIntrusionCount++;
        }
      }
    }

    // Verify solid wall segments (non-gate) do not block gate passage corridors
    for (const def of defenses) {
      if (def.isGatePassage || def.allowsPassage) continue;
      for (const gate of gates) {
        if (SettlementLayoutPlannerBase.boxesOverlap2D(def, gate, -0.15)) {
          gateObstructionCount++;
        }
      }
    }

    const gateConnectivityValid = gates.length > 0 && gateObstructionCount === 0;
    return {
      valid: buildingOverlapCount === 0 && gateObstructionCount === 0 && roadIntrusionCount === 0 && gateConnectivityValid,
      buildingOverlapCount,
      gateObstructionCount,
      roadIntrusionCount,
      gateConnectivityValid,
      overlapPairs,
    };
  }
}

/**
 * 10. High-Precision Micro-Voxel Single Building Polymorphic Base Class
 * Standardizes leveling stone foundations, staggered masonry courses, half-timber / pilaster framing,
 * polity-specific pitched / stepped-gable / curved-glazed roofs, dormers, glowing windows, chimneys,
 * and gravity-consistent prosperity/decay masks with provable 0-floating-voxel pruning.
 */
export class ArchitecturalBuildingBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);
    this.buildingRole = config.buildingRole || 'townhouse';
    this.voxelSize = Number(config.voxelSize ?? 0.25);
    this.stories = Number(config.stories ?? 2);
    this.hasDormers = Boolean(config.hasDormers ?? true);
    this.hasChimney = Boolean(config.hasChimney ?? true);
    this.windowStyle = config.windowStyle || 'mullioned'; // 'mullioned' | 'gothic_rose' | 'arched_brass' | 'slit_loophole'
  }

  /**
   * 6-connected BFS ground support filter from vy === 0.
   * Provably removes 100% of disconnected floating voxels after battle/ruin breach carving.
   */
  static pruneUnsupportedFloatingVoxels(vol) {
    const sx = vol.sx;
    const sy = vol.sy;
    const sz = vol.sz;
    const total = sx * sy * sz;
    const data = vol.data;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    // Seed all solid voxels resting on the ground base slice (y = 0)
    const groundLimit = sx * sz;
    for (let idx = 0; idx < groundLimit; idx++) {
      if (data[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }

    const strideZ = vol.strideZ;
    const strideY = vol.strideY;

    while (head < tail) {
      const curr = queue[head++];
      const y = (curr / strideY) | 0;
      const rem = curr - y * strideY;
      const z = (rem / strideZ) | 0;
      const x = rem - z * strideZ;

      if (x > 0) {
        const n = curr - 1;
        if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (x + 1 < sx) {
        const n = curr + 1;
        if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = curr - strideZ;
        if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (z + 1 < sz) {
        const n = curr + strideZ;
        if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = curr - strideY;
        if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (y + 1 < sy) {
        const n = curr + strideY;
        if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
    }

    let prunedCount = 0;
    for (let i = 0; i < total; i++) {
      if (data[i] !== 0 && !visited[i]) {
        data[i] = 0;
        prunedCount++;
      }
    }
    return prunedCount;
  }

  stampFoundationPlinth(vol, spec, palette) {
    const { x0, x1, z0, z1, plinthTopVy = 3 } = spec;
    vol.box(x0 - 1, 0, z0 - 1, x1 + 1, plinthTopVy - 1, z1 + 1, (vx, vy, vz) =>
      ((_hashInt3(vx >> 1, vy, vz >> 1) & 1) ? palette.foundationStone : palette.cobbleSecondary)
    );
    vol.box(x0 - 1, plinthTopVy, z0 - 1, x1 + 1, plinthTopVy, z1 + 1, palette.foundationTrim);
    vol.box(x0, plinthTopVy, z0, x1, plinthTopVy, z1, (vx, _vy, vz) =>
      (((vx + vz) & 2) ? palette.cobblePrimary : palette.cobbleSecondary)
    );
  }

  stampStaggeredMasonryWalls(vol, spec, palette, options = {}) {
    const { x0, x1, z0, z1 } = spec;
    const y0 = options.y0 ?? (spec.plinthTopVy + 1);
    const y1 = options.y1 ?? (y0 + 10);
    const wallThick = options.wallThick ?? 2;
    const usePlaster = Boolean(options.usePlaster);

    const wallColorFn = (vx, vy, vz) => {
      const isCorner = (vx <= x0 + 1 || vx >= x1 - 1) && (vz <= z0 + 1 || vz >= z1 - 1);
      if (isCorner && !usePlaster) {
        return (vy & 2) ? palette.wallQuoin : palette.foundationTrim;
      }
      const course = vy >> 1;
      const stag = (course & 1) * 2;
      const h = _hashInt3((vx + stag) >> 2, course, (vz + stag) >> 2);
      if (!usePlaster && (vy & 1) === 0 && ((vx + stag) & 7) === 0) {
        return palette.foundationStone;
      }
      return (h & 1) ? palette.wallPrimary : palette.wallSecondary;
    };

    vol.box(x0, y0, z0, x1, y1, z1, wallColorFn);
    if (x1 - x0 > wallThick * 2 + 1 && z1 - z0 > wallThick * 2 + 1) {
      vol.box(x0 + wallThick, y0, z0 + wallThick, x1 - wallThick, y1, z1 - wallThick, 0);
    }

    // Carve main front doorway (+Z default or spec.doorSide)
    if (options.carveDoor !== false) {
      const doorSide = spec.doorSide || '+z';
      const midX = (x0 + x1) >> 1;
      const midZ = (z0 + z1) >> 1;
      const doorH = Math.min(7, Math.max(4, y1 - y0 - 2));
      if (doorSide === '+z') {
        vol.box(midX - 2, y0, z1 - wallThick, midX + 2, y0 + doorH - 1, z1, 0);
        vol.box(midX - 3, y0 + doorH, z1 - 1, midX + 3, y0 + doorH, z1 + 1, palette.timberFrame);
      } else if (doorSide === '-z') {
        vol.box(midX - 2, y0, z0, midX + 2, y0 + doorH - 1, z0 + wallThick, 0);
        vol.box(midX - 3, y0 + doorH, z0 - 1, midX + 3, y0 + doorH, z0 + 1, palette.timberFrame);
      } else if (doorSide === '+x') {
        vol.box(x1 - wallThick, y0, midZ - 2, x1, y0 + doorH - 1, midZ + 2, 0);
        vol.box(x1 - 1, y0 + doorH, midZ - 3, x1 + 1, y0 + doorH, midZ + 3, palette.timberFrame);
      } else {
        vol.box(x0, y0, midZ - 2, x0 + wallThick, y0 + doorH - 1, midZ + 2, 0);
        vol.box(x0 - 1, y0 + doorH, midZ - 3, x0 + 1, y0 + doorH, midZ + 3, palette.timberFrame);
      }
    }
  }

  stampFramingAndPilasters(vol, spec, palette, polity, options = {}) {
    const { x0, x1, z0, z1 } = spec;
    const y0 = options.y0 ?? (spec.plinthTopVy + 1);
    const y1 = options.y1 ?? (y0 + 10);
    const profile = polity?.roofStyle?.profileType || 'tudor_steep';
    const matMetal = 1;

    if (profile === 'tudor_steep') {
      // Dark-oak corner posts, horizontal belt beams, vertical studs & diagonal braces
      for (const cx of [x0, x1]) {
        for (const cz of [z0, z1]) {
          vol.box(cx, y0, cz, cx, y1, cz, palette.timberFrame);
        }
      }
      vol.box(x0, y0, z0, x1, y0, z0, palette.timberFrame);
      vol.box(x0, y0, z1, x1, y0, z1, palette.timberFrame);
      vol.box(x0, y1, z0, x1, y1, z0, palette.timberFrame);
      vol.box(x0, y1, z1, x1, y1, z1, palette.timberFrame);
      vol.box(x0, y1, z0, x0, y1, z1, palette.timberFrame);
      vol.box(x1, y1, z0, x1, y1, z1, palette.timberFrame);

      const spanX = x1 - x0;
      const step = Math.max(4, Math.floor(spanX / 3));
      for (let vx = x0 + step; vx <= x1 - 3; vx += step) {
        vol.box(vx, y0, z0, vx, y1, z0, palette.timberFrame);
        vol.box(vx, y0, z1, vx, y1, z1, palette.timberFrame);
      }
      // Diagonal Tudor corner braces on front/back faces
      const braceSpan = Math.min(5, y1 - y0 - 1);
      for (let i = 1; i < braceSpan; i++) {
        if (x0 + 1 + i < x1 - 1) {
          vol.set(x0 + 1 + i, y0 + i, z0, palette.timberFrame);
          vol.set(x1 - 1 - i, y0 + i, z0, palette.timberFrame);
          vol.set(x0 + 1 + i, y0 + i, z1, palette.timberFrame);
          vol.set(x1 - 1 - i, y0 + i, z1, palette.timberFrame);
        }
      }
    } else if (profile === 'dwarven_stepped_gable') {
      // Heavy granite corner buttresses + brass rivet bands
      for (const cx of [x0, x1 - 1]) {
        for (const cz of [z0, z1 - 1]) {
          vol.box(cx, y0, cz, cx + 1, y1, cz + 1, palette.wallQuoin);
        }
      }
      const midY = (y0 + y1) >> 1;
      vol.box(x0, midY, z0, x1, midY, z0, palette.metalAccent, matMetal);
      vol.box(x0, midY, z1, x1, midY, z1, palette.metalAccent, matMetal);
      vol.box(x0, midY, z0, x0, midY, z1, palette.metalAccent, matMetal);
      vol.box(x1, midY, z0, x1, midY, z1, palette.metalAccent, matMetal);
    } else if (profile === 'elven_double_curve') {
      // Slender white-stone colonnade pilasters + flowering vine garlands
      for (const cx of [x0, (x0 + x1) >> 1, x1]) {
        vol.box(cx, y0, z0, cx, y1, z0, palette.foundationTrim);
        vol.box(cx, y0, z1, cx, y1, z1, palette.foundationTrim);
      }
      for (let vy = y0; vy <= Math.min(y1 - 1, y0 + 6); vy++) {
        vol.set(x0, vy, z1, palette.vineHex);
        vol.set(x1, vy, z1, palette.vineHex);
        if ((vy & 1) === 1 && Array.isArray(palette.flowerPalette) && palette.flowerPalette.length > 0) {
          vol.set(x0 + 1, vy, z1, palette.flowerPalette[vy % palette.flowerPalette.length]);
        }
      }
    } else {
      // Ironthorn basalt buttresses & dark-iron spike bands
      for (const cx of [x0, x1]) {
        for (const cz of [z0, z1]) {
          vol.box(cx, y0, cz, cx, y1 + 1, cz, palette.metalPrimary, matMetal);
        }
      }
      vol.box(x0 - 1, y0, z0 - 1, x0, Math.min(y1, y0 + 4), z0, palette.foundationStone);
      vol.box(x1, y0, z0 - 1, x1 + 1, Math.min(y1, y0 + 4), z0, palette.foundationStone);
      vol.box(x0 - 1, y0, z1, x0, Math.min(y1, y0 + 4), z1 + 1, palette.foundationStone);
      vol.box(x1, y0, z1, x1 + 1, Math.min(y1, y0 + 4), z1 + 1, palette.foundationStone);
    }
  }

  stampRoofAndGables(vol, spec, palette, roofStyle = {}) {
    const { x0, x1, z0, z1, roofBaseVy } = spec;
    const ridgeAlongZ = Boolean(spec.ridgeAlongZ);
    const profile = roofStyle.profileType || 'tudor_steep';
    const overhang = Math.max(1, Math.round((roofStyle.overhangM ?? 0.5) / this.voxelSize));
    const matMetal = 1;

    if (!ridgeAlongZ) {
      const midZ = (z0 + z1) * 0.5;
      const halfSpan = (z1 - z0) * 0.5 + overhang;
      const peakSteps = Math.max(3, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.72)));

      for (let i = 0; i <= peakSteps; i++) {
        const t = i / peakSteps;
        // Elven double-curved concave eaves flare gracefully outward at lower courses
        const curveT = profile === 'elven_double_curve' ? Math.pow(1 - t, 1.42) : (1 - t);
        const curHalf = Math.max(0.5, halfSpan * curveT);
        const vzA = Math.round(midZ - curHalf);
        const vzB = Math.round(midZ + curHalf);
        const vy = roofBaseVy + i;
        const tileCol = (i & 1) === 0 ? palette.roofPrimary : palette.roofSecondary;

        // Gable masonry/plaster end walls
        if (vzB - vzA >= 2) {
          vol.box(x0, vy, Math.max(z0, vzA + 1), x0 + 1, vy, Math.min(z1, vzB - 1), palette.wallPrimary);
          vol.box(x1 - 1, vy, Math.max(z0, vzA + 1), x1, vy, Math.min(z1, vzB - 1), palette.wallPrimary);
        }

        const rx0 = profile === 'dwarven_stepped_gable' ? x0 : x0 - overhang;
        const rx1 = profile === 'dwarven_stepped_gable' ? x1 : x1 + overhang;
        vol.box(rx0, vy, vzA, rx1, vy, Math.min(vzB, vzA + 1), tileCol);
        vol.box(rx0, vy, Math.max(vzA, vzB - 1), rx1, vy, vzB, tileCol);

        // Dwarven stepped corbie-gable merlons rising 1 voxel above roof slope at x0 and x1
        if (profile === 'dwarven_stepped_gable' && (i & 1) === 0) {
          vol.box(x0, vy + 1, vzA, x0 + 1, vy + 1, Math.min(vzB, vzA + 1), palette.wallQuoin);
          vol.box(x0, vy + 1, Math.max(vzA, vzB - 1), x0 + 1, vy + 1, vzB, palette.wallQuoin);
          vol.box(x1 - 1, vy + 1, vzA, x1, vy + 1, Math.min(vzB, vzA + 1), palette.wallQuoin);
          vol.box(x1 - 1, vy + 1, Math.max(vzA, vzB - 1), x1, vy + 1, vzB, palette.wallQuoin);
        }
      }

      const ridgeVy = roofBaseVy + peakSteps;
      const midZi = Math.round(midZ);
      const ridgeMat = (profile === 'dwarven_stepped_gable' || profile === 'ironthorn_bastion_pitched') ? matMetal : 0;
      const ridgeCol = profile === 'elven_double_curve'
        ? palette.metalAccent
        : (profile === 'dwarven_stepped_gable' ? palette.metalAccent : palette.roofRidge);
      vol.box(x0 - overhang, ridgeVy, midZi, x1 + overhang, ridgeVy + 1, midZi, ridgeCol, ridgeMat);

      if (profile === 'elven_double_curve') {
        // Upturned silver-jade ridgehorn finials at both gable peaks
        vol.box(x0 - overhang, ridgeVy + 1, midZi, x0 - overhang, ridgeVy + 2, midZi, palette.metalAccent, matMetal);
        vol.box(x1 + overhang, ridgeVy + 1, midZi, x1 + overhang, ridgeVy + 2, midZi, palette.metalAccent, matMetal);
      } else if (profile === 'ironthorn_bastion_pitched') {
        for (let vx = x0; vx <= x1; vx += 4) {
          vol.set(vx, ridgeVy + 2, midZi, palette.metalPrimary, matMetal);
        }
      }
      return ridgeVy + 1;
    }

    const midX = (x0 + x1) * 0.5;
    const halfSpan = (x1 - x0) * 0.5 + overhang;
    const peakSteps = Math.max(3, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.72)));

    for (let i = 0; i <= peakSteps; i++) {
      const t = i / peakSteps;
      const curveT = profile === 'elven_double_curve' ? Math.pow(1 - t, 1.42) : (1 - t);
      const curHalf = Math.max(0.5, halfSpan * curveT);
      const vxA = Math.round(midX - curHalf);
      const vxB = Math.round(midX + curHalf);
      const vy = roofBaseVy + i;
      const tileCol = (i & 1) === 0 ? palette.roofPrimary : palette.roofSecondary;

      if (vxB - vxA >= 2) {
        vol.box(Math.max(x0, vxA + 1), vy, z0, Math.min(x1, vxB - 1), vy, z0 + 1, palette.wallPrimary);
        vol.box(Math.max(x0, vxA + 1), vy, z1 - 1, Math.min(x1, vxB - 1), vy, z1, palette.wallPrimary);
      }

      const rz0 = profile === 'dwarven_stepped_gable' ? z0 : z0 - overhang;
      const rz1 = profile === 'dwarven_stepped_gable' ? z1 : z1 + overhang;
      vol.box(vxA, vy, rz0, Math.min(vxB, vxA + 1), vy, rz1, tileCol);
      vol.box(Math.max(vxA, vxB - 1), vy, rz0, vxB, vy, rz1, tileCol);

      if (profile === 'dwarven_stepped_gable' && (i & 1) === 0) {
        vol.box(vxA, vy + 1, z0, Math.min(vxB, vxA + 1), vy + 1, z0 + 1, palette.wallQuoin);
        vol.box(Math.max(vxA, vxB - 1), vy + 1, z0, vxB, vy + 1, z0 + 1, palette.wallQuoin);
        vol.box(vxA, vy + 1, z1 - 1, Math.min(vxB, vxA + 1), vy + 1, z1, palette.wallQuoin);
        vol.box(Math.max(vxA, vxB - 1), vy + 1, z1 - 1, vxB, vy + 1, z1, palette.wallQuoin);
      }
    }

    const ridgeVy = roofBaseVy + peakSteps;
    const midXi = Math.round(midX);
    const ridgeMat = (profile === 'dwarven_stepped_gable' || profile === 'ironthorn_bastion_pitched') ? matMetal : 0;
    const ridgeCol = profile === 'elven_double_curve'
      ? palette.metalAccent
      : (profile === 'dwarven_stepped_gable' ? palette.metalAccent : palette.roofRidge);
    vol.box(midXi, ridgeVy, z0 - overhang, midXi, ridgeVy + 1, z1 + overhang, ridgeCol, ridgeMat);
    return ridgeVy + 1;
  }

  stampDormersWindowsAndChimney(vol, spec, palette, prosperityState = PROSPERITY_STATES.FLOURISHING) {
    const { x0, x1, z0, z1, plinthTopVy = 3, roofBaseVy } = spec;
    const state = normalizeProsperityState(prosperityState);
    const matEmissive = 2;
    const glowActive = state !== PROSPERITY_STATES.RUINED;
    const winCol = glowActive ? palette.windowGlow : palette.charredTimber;
    const winMat = glowActive ? matEmissive : 0;

    const midX = (x0 + x1) >> 1;
    const midZ = (z0 + z1) >> 1;
    const wy0 = plinthTopVy + 4;
    const wy1 = Math.min(roofBaseVy - 2, wy0 + 3);

    if (wy1 >= wy0 && x1 - x0 >= 10) {
      // Flanking mullioned windows on Z faces
      for (const wx of [x0 + 3, x1 - 4]) {
        vol.box(wx, wy0, z0, wx + 1, wy1, z0, winCol, winMat);
        vol.box(wx, wy0 - 1, z0, wx + 1, wy0 - 1, z0, palette.foundationTrim);
        if (Math.abs(wx - midX) >= 3) {
          vol.box(wx, wy0, z1, wx + 1, wy1, z1, winCol, winMat);
          vol.box(wx, wy0 - 1, z1, wx + 1, wy0 - 1, z1, palette.foundationTrim);
        }
      }
    }
    if (wy1 >= wy0 && z1 - z0 >= 10) {
      for (const wz of [z0 + 3, z1 - 4]) {
        if (Math.abs(wz - midZ) >= 2) {
          vol.box(x0, wy0, wz, x0, wy1, wz + 1, winCol, winMat);
          vol.box(x1, wy0, wz, x1, wy1, wz + 1, winCol, winMat);
        }
      }
    }

    // Optional gabled dormer on roof slope
    if (this.hasDormers && spec.hasDormer !== false && x1 - x0 >= 10 && z1 - z0 >= 8) {
      if (!spec.ridgeAlongZ) {
        const dz = z1 - 2;
        const dy = roofBaseVy + 1;
        vol.box(midX - 2, dy, dz - 2, midX + 2, dy + 3, dz, palette.wallPrimary);
        vol.box(midX - 3, dy + 3, dz - 2, midX + 3, dy + 4, dz + 1, palette.roofPrimary);
        vol.box(midX - 1, dy + 4, dz - 2, midX + 1, dy + 5, dz + 1, palette.roofSecondary);
        vol.box(midX - 1, dy + 1, dz, midX + 1, dy + 2, dz, winCol, winMat);
      } else {
        const dx = x1 - 2;
        const dy = roofBaseVy + 1;
        vol.box(dx - 2, dy, midZ - 2, dx, dy + 3, midZ + 2, palette.wallPrimary);
        vol.box(dx - 2, dy + 3, midZ - 3, dx + 1, dy + 4, midZ + 3, palette.roofPrimary);
        vol.box(dx - 2, dy + 4, midZ - 1, dx + 1, dy + 5, midZ + 1, palette.roofSecondary);
        vol.box(dx, dy + 1, midZ - 1, dx, dy + 2, midZ + 1, winCol, winMat);
      }
    }

    // Masonry chimney rising from corner through roof
    if (this.hasChimney && spec.hasChimney !== false) {
      const cx = x0 + 2;
      const cz = z0 + 2;
      const chTop = Math.min(vol.sy - 2, (spec.roofPeakVy || (roofBaseVy + 6)) + 3);
      vol.box(cx, plinthTopVy + 1, cz, cx + 2, chTop, cz + 2, palette.foundationStone);
      vol.box(cx - 1, chTop - 1, cz - 1, cx + 3, chTop, cz + 3, palette.foundationTrim);
      vol.set(cx + 1, chTop, cz + 1, state === PROSPERITY_STATES.RUINED ? palette.emberGlow : 0, state === PROSPERITY_STATES.RUINED ? matEmissive : 0);
    }
  }

  /**
   * Applies physically grounded geometric & decorative mutations across the 4 prosperity/decay tiers:
   * - prosperous: silk vertical banners, glowing lantern garlands, window flower boxes;
   * - flourishing: intact clean construction;
   * - weathered: ground-connected creeping corner moss/vines & nailed timber repair patches;
   * - ruined: gravity-consistent diagonal roof/battlement breach plane, exposed charred rafters,
   *   ground-level fallen stone rubble piles, toppled broken banner, smoldering/eerie embers,
   *   followed by 6-connected ground BFS floating-voxel pruning!
   */
  applyProsperityAndDecayMask(vol, spec, palette, prosperityState = PROSPERITY_STATES.FLOURISHING, seedSalt = 0) {
    const state = normalizeProsperityState(prosperityState);
    const { x0, x1, z0, z1, plinthTopVy = 3, roofBaseVy = 14 } = spec;
    const matMetal = 1;
    const matEmissive = 2;

    if (state === PROSPERITY_STATES.PROSPEROUS) {
      // 1. Window flower boxes & blooms along front/back walls
      const flowerY = plinthTopVy + 3;
      const flowers = palette.flowerPalette || [0xf43f5e, 0xfbbf24, 0x38bdf8];
      if (x1 - x0 >= 10 && z1 + 1 < vol.sz) {
        for (const wx of [x0 + 3, x1 - 4]) {
          vol.box(wx, flowerY, z1 + 1, wx + 1, flowerY, z1 + 1, palette.timberPlank);
          if (flowerY + 1 < vol.sy) {
            vol.set(wx, flowerY + 1, z1 + 1, flowers[(wx + seedSalt) % flowers.length]);
            vol.set(wx + 1, flowerY + 1, z1 + 1, palette.mossHex);
          }
        }
      }
      // 2. Hanging silk national banner & warm street lantern at front corner
      if (z1 + 1 < vol.sz && roofBaseVy >= plinthTopVy + 6) {
        const bx = Math.min(x1 - 1, x0 + 2);
        vol.box(bx, roofBaseVy - 1, z1 + 1, bx + 1, roofBaseVy - 1, z1 + 1, palette.metalAccent, matMetal);
        vol.box(bx, Math.max(plinthTopVy + 2, roofBaseVy - 6), z1 + 1, bx + 1, roofBaseVy - 2, z1 + 1, palette.bannerPrimary || palette.roofPrimary);
        vol.set(bx, Math.max(plinthTopVy + 3, roofBaseVy - 4), z1 + 1, palette.bannerEmblem || palette.metalAccent, matMetal);
        const lx = Math.max(x0 + 1, x1 - 2);
        vol.set(lx, roofBaseVy - 1, z1 + 1, palette.metalPrimary, matMetal);
        vol.set(lx, roofBaseVy - 2, z1 + 1, palette.windowGlow, matEmissive);
      }
      return;
    }

    if (state === PROSPERITY_STATES.FLOURISHING) {
      // Standard tidy heraldic pennant on larger buildings
      if (z1 + 1 < vol.sz && roofBaseVy >= plinthTopVy + 7 && x1 - x0 >= 10) {
        const bx = x0 + 2;
        vol.set(bx, roofBaseVy - 1, z1 + 1, palette.timberFrame);
        vol.box(bx, roofBaseVy - 4, z1 + 1, bx, roofBaseVy - 2, z1 + 1, palette.bannerPrimary || palette.roofPrimary);
      }
      return;
    }

    if (state === PROSPERITY_STATES.WEATHERED) {
      // 1. Contiguous ground-anchored creeping moss & climbing ivy at corners (never floating!)
      const corners = [
        [x0, z0],
        [x1, z0],
        [x0, z1],
        [x1, z1],
      ];
      for (let c = 0; c < corners.length; c++) {
        const [cx, cz] = corners[c];
        const climbH = plinthTopVy + 2 + ((_hashInt3(cx, c, seedSalt) % 5));
        for (let vy = 1; vy <= Math.min(vol.sy - 2, climbH); vy++) {
          if (vol.get(cx, vy, cz) !== 0) {
            vol.set(cx, vy, cz, (vy & 1) ? palette.mossHex : palette.vineHex);
          }
        }
      }
      // 2. Timber plank repair patch nailed over weathered masonry wall
      const midZ = (z0 + z1) >> 1;
      const patchY = plinthTopVy + 2;
      if (patchY + 1 < roofBaseVy) {
        vol.box(x0, patchY, Math.max(z0 + 1, midZ - 1), x0, patchY + 1, Math.min(z1 - 1, midZ + 1), palette.timberPlank);
      }
      return;
    }

    // PROSPERITY_STATES.RUINED:
    // 1. Gravity-consistent diagonal breach cutting from a deterministic corner downward along roof & upper wall
    const breachEast = ((seedSalt & 1) === 0);
    const breachSouth = (((seedSalt >>> 1) & 1) === 0);
    const cornerVx = breachEast ? x1 : x0;
    const cornerVz = breachSouth ? z1 : z0;
    const spanDiag = Math.max(6, Math.hypot(x1 - x0, z1 - z0));
    const minFloorRemainVy = Math.max(2, plinthTopVy + 2);

    for (let vz = 0; vz < vol.sz; vz++) {
      for (let vx = 0; vx < vol.sx; vx++) {
        const dist = Math.hypot(vx - cornerVx, vz - cornerVz);
        const normD = dist / spanDiag;
        const jag = ((_hashInt3(vx >> 1, seedSalt, vz >> 1) & 3) - 1);
        // Columns near breach corner collapse down to lower wall; columns past 58% diagonal remain standing
        if (normD < 0.62) {
          const maxKeepVy = Math.max(
            minFloorRemainVy,
            Math.floor(minFloorRemainVy + Math.pow(normD / 0.62, 1.15) * (vol.sy - minFloorRemainVy) + jag)
          );
          for (let vy = maxKeepVy + 1; vy < vol.sy; vy++) {
            vol.set(vx, vy, vz, 0);
          }
          // Scorch rim voxels right along the fracture surface
          if (maxKeepVy < vol.sy && vol.get(vx, maxKeepVy, vz) !== 0) {
            vol.set(vx, maxKeepVy, vz, ((vx + vz) & 1) ? palette.charredTimber : palette.rubbleStone);
          }
        }
      }
    }

    // 2. Exposed charred roof rafters bridging across the surviving walls at roofBaseVy
    if (roofBaseVy < vol.sy - 1) {
      if (!spec.ridgeAlongZ) {
        for (let rx = x0 + 2; rx <= x1 - 2; rx += 3) {
          if (vol.get(rx, roofBaseVy - 1, z0) !== 0 && vol.get(rx, roofBaseVy - 1, z1) !== 0) {
            vol.box(rx, roofBaseVy, z0, rx, roofBaseVy, z1, palette.charredTimber);
          }
        }
      } else {
        for (let rz = z0 + 2; rz <= z1 - 2; rz += 3) {
          if (vol.get(x0, roofBaseVy - 1, rz) !== 0 && vol.get(x1, roofBaseVy - 1, rz) !== 0) {
            vol.box(x0, roofBaseVy, rz, x1, roofBaseVy, rz, palette.charredTimber);
          }
        }
      }
    }

    // 3. Fallen masonry rubble pile & smoldering/eerie embers on ground at breached corner
    const rubX0 = Math.max(0, cornerVx - 3);
    const rubX1 = Math.min(vol.sx - 1, cornerVx + 2);
    const rubZ0 = Math.max(0, cornerVz - 3);
    const rubZ1 = Math.min(vol.sz - 1, cornerVz + 2);
    for (let rz = rubZ0; rz <= rubZ1; rz++) {
      for (let rx = rubX0; rx <= rubX1; rx++) {
        const dCorner = Math.hypot(rx - cornerVx, rz - cornerVz);
        if (dCorner <= 3.4) {
          const pileH = Math.max(1, Math.min(plinthTopVy + 2, Math.round(3.6 - dCorner)));
          for (let ry = 0; ry <= pileH; ry++) {
            const col = ((rx + ry + rz) % 3 === 0) ? palette.charredTimber : palette.rubbleStone;
            vol.set(rx, ry, rz, col);
          }
        }
      }
    }
    // Glowing ember / ghostly arcane cinder resting directly atop the rubble pile
    const emX = Math.max(1, Math.min(vol.sx - 2, cornerVx + (breachEast ? -1 : 1)));
    const emZ = Math.max(1, Math.min(vol.sz - 2, cornerVz + (breachSouth ? -1 : 1)));
    let topRubY = 0;
    for (let ry = 0; ry < Math.min(vol.sy - 2, plinthTopVy + 4); ry++) {
      if (vol.get(emX, ry, emZ) !== 0) topRubY = ry;
    }
    const emberHex = ((seedSalt & 2) === 0) ? palette.emberGlow : palette.eerieGlow;
    vol.set(emX, topRubY + 1, emZ, emberHex, matEmissive);

    // 4. Provable 6-connected ground flood-fill sweep guaranteeing ZERO floating blocks!
    ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
  }
}

/* ============================================================================
 * V18 Era of Isekai Labyrinth Ecology & Interconnected Ensemble Sagas
 * (《异界迷宫生态与万象群像纪元》 Core Polymorphic Base-Class Hierarchy)
 * ========================================================================== */

export const GUILD_PLATE_RANKS = Object.freeze([
  'F',
  'E',
  'D',
  'C',
  'B',
  'A',
  'S',
  'SS',
  'SSS',
]);

export const ISEKAI_MAGIC_STONE_TIERS = GUILD_PLATE_RANKS;

export const GUILD_PLATE_RANK_METADATA = Object.freeze({
  F: Object.freeze({ rank: 'F', order: 0, plateNameZh: '灰铁铭牌', plateNameEn: 'Grey-Iron Plate', baseMagicStoneGold: 8 }),
  E: Object.freeze({ rank: 'E', order: 1, plateNameZh: '青铜铭牌', plateNameEn: 'Bronze Plate', baseMagicStoneGold: 18 }),
  D: Object.freeze({ rank: 'D', order: 2, plateNameZh: '黑钢铭牌', plateNameEn: 'Black-Steel Plate', baseMagicStoneGold: 36 }),
  C: Object.freeze({ rank: 'C', order: 3, plateNameZh: '纹银铭牌', plateNameEn: 'Engraved-Silver Plate', baseMagicStoneGold: 72 }),
  B: Object.freeze({ rank: 'B', order: 4, plateNameZh: '曜金铭牌', plateNameEn: 'Burnished-Gold Plate', baseMagicStoneGold: 145 }),
  A: Object.freeze({ rank: 'A', order: 5, plateNameZh: '白金精金铭牌', plateNameEn: 'Platinum-Adamant Plate', baseMagicStoneGold: 290 }),
  S: Object.freeze({ rank: 'S', order: 6, plateNameZh: '星陨秘银铭牌', plateNameEn: 'Starfall-Mythril Plate', baseMagicStoneGold: 560 }),
  SS: Object.freeze({ rank: 'SS', order: 7, plateNameZh: '绯金龙晶铭牌', plateNameEn: 'Crimson-Dragoncrystal Plate', baseMagicStoneGold: 1120 }),
  SSS: Object.freeze({ rank: 'SSS', order: 8, plateNameZh: '神代山铜铭牌', plateNameEn: 'Age-of-Gods Orichalcum Plate', baseMagicStoneGold: 2400 }),
});

const LEGACY_GUILD_RANK_ALIASES = Object.freeze({
  COPPER: 'F',
  GREY_IRON: 'F',
  ASH_IRON: 'F',
  BRONZE: 'E',
  IRON: 'D',
  BLACK_STEEL: 'D',
  SILVER: 'C',
  GOLD: 'B',
  PLATINUM: 'A',
  ADAMANT: 'A',
  MYTHRIL: 'S',
  MITHRIL: 'S',
  DRAGONCRYSTAL: 'SS',
  ORICHALCUM: 'SSS',
  LEGEND: 'SSS',
});

export function normalizeGuildAndMagicTier(rawTier, fallback = 'F') {
  if (typeof rawTier === 'number' && Number.isFinite(rawTier)) {
    const clampedIdx = Math.max(0, Math.min(GUILD_PLATE_RANKS.length - 1, Math.round(rawTier)));
    return GUILD_PLATE_RANKS[clampedIdx];
  }
  const upper = String(rawTier || '').trim().toUpperCase();
  if (GUILD_PLATE_RANK_METADATA[upper]) return upper;
  if (LEGACY_GUILD_RANK_ALIASES[upper]) return LEGACY_GUILD_RANK_ALIASES[upper];
  return GUILD_PLATE_RANK_METADATA[fallback] ? fallback : 'F';
}

export function compareGuildPlateRanks(rankA, rankB) {
  const normA = normalizeGuildAndMagicTier(rankA, 'F');
  const normB = normalizeGuildAndMagicTier(rankB, 'F');
  return GUILD_PLATE_RANK_METADATA[normA].order - GUILD_PLATE_RANK_METADATA[normB].order;
}

export function meetsGuildRankRequirement(actorRank, requiredRank) {
  return compareGuildPlateRanks(actorRank, requiredRank) >= 0;
}

export const SUBTERRANEAN_STRATUM_IDS = Object.freeze({
  SURFACE_OVERWORLD: 'surface_overworld',
  STRATUM_1_SUNLIT_RUIN_MEADOW: 'stratum_1_sunlit_ruin_meadow',
  STRATUM_2_STALACTITE_UNDERGROUND_RIVER: 'stratum_2_stalactite_underground_river',
  STRATUM_3_SUNKEN_GOLDEN_VILLAGE: 'stratum_3_sunken_golden_village',
  STRATUM_4_GIANT_FUNGAL_GLOWFOREST: 'stratum_4_giant_fungal_glowforest',
  STRATUM_5_FROZEN_CRYSTAL_AQUIFER: 'stratum_5_frozen_crystal_aquifer',
  STRATUM_6_MAGMA_ABYSS_CRUCIBLE: 'stratum_6_magma_abyss_crucible',
});

export const LABYRINTH_INHABITED_STRUCTURE_TYPES = Object.freeze({
  SEMI_SUNKEN_STONE_TIMBER_COTTAGE: 'semi_sunken_stone_timber_cottage',
  UNDERGROUND_RIVER_WATERMILL: 'underground_river_watermill',
  MONSTER_CHEF_HUNTER_SAFEHOUSE: 'monster_chef_hunter_safehouse',
  SUBTERRANEAN_GOLDEN_COUNTRY_FARMHOUSE: 'subterranean_golden_country_farmhouse',
  DWARVEN_WARD_STONE_LODGE: 'dwarven_ward_stone_lodge',
  ORCISH_GRANARY_CABIN: 'orcish_granary_cabin',
});

export const VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES = Object.freeze({
  SLANTED_RAIN_STREAKS: 'slanted_rain_streaks',
  SAKURA_PETALS: 'sakura_petals',
  AUTUMN_MAPLE_LEAVES: 'autumn_maple_leaves',
  CRYSTALLINE_SNOWFLAKES: 'crystalline_snowflakes',
  VOLCANIC_CINDER_ASH: 'volcanic_cinder_ash',
  MANA_AURORA_SPORES: 'mana_aurora_spores',
  CRIMSON_MIASMA_WISP: 'crimson_miasma_wisp',
  GOLDEN_MEADOW_POLLEN: 'golden_meadow_pollen',
  COASTAL_SEA_MIST_SPRAY: 'coastal_sea_mist_spray',
  THUNDER_STORM_HAIL: 'thunder_storm_hail',
  BADLAND_OCHRE_SAND: 'badland_ochre_sand',
  SUBTERRANEAN_GLOW_SPORES: 'subterranean_glow_spores',
});

export const TWELVE_CANONICAL_VOLUMETRIC_WEATHER_STATES = Object.freeze([
  'spring_sakura_breeze',
  'summer_sunlit_pollen',
  'autumn_maple_gust',
  'monsoon_slanted_rain',
  'thunder_tempest_deluge',
  'coastal_tradewind_spray',
  'winter_gentle_snowfall',
  'frostspine_polar_blizzard',
  'volcanic_cinder_ashfall',
  'badland_dust_squall',
  'astral_mana_aurora_spore',
  'blighted_crimson_miasma',
]);

export function hashSeedString32(seedInput) {
  const s = String(seedInput ?? 'cinder-v18-default');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function deterministicRoll01(seedInput, salt = 0) {
  const base = typeof seedInput === 'number' ? (seedInput | 0) : hashSeedString32(seedInput);
  const h = _hashInt3(base, salt | 0, (base >>> 11) ^ Math.imul(salt | 0, 2654435761));
  return (h & 0x00ffffff) / 0x01000000;
}

function _valueNoise2D(x, z, seedInt) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = zf * zf * (3 - 2 * zf);

  const n00 = (_hashInt3(xi, seedInt, zi) & 0xffff) / 65535;
  const n10 = (_hashInt3(xi + 1, seedInt, zi) & 0xffff) / 65535;
  const n01 = (_hashInt3(xi, seedInt, zi + 1) & 0xffff) / 65535;
  const n11 = (_hashInt3(xi + 1, seedInt, zi + 1) & 0xffff) / 65535;

  const nx0 = n00 + (n10 - n00) * u;
  const nx1 = n01 + (n11 - n01) * u;
  return (nx0 + (nx1 - nx0) * v) * 2 - 1;
}

export function sampleDeterministicFbm2D(x, z, seedInput = 0, octaves = 4, baseFreq = 0.025) {
  const seedInt = typeof seedInput === 'number' ? (seedInput | 0) : hashSeedString32(seedInput);
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;
  const oct = Math.max(1, Math.min(6, octaves | 0));
  for (let i = 0; i < oct; i++) {
    sum += _valueNoise2D(x * freq, z * freq, seedInt + i * 1013) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return norm > 0 ? sum / norm : 0;
}

function _clampNum(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * 11. Isekai & Dungeon-Meshi Monster Anatomy, Trophic Chain & Ecological Counterplay Base Class
 *     ('IsekaiMonsterEcologyArchetypeBase')
 */
export class IsekaiMonsterEcologyArchetypeBase extends ArticulatedCreatureSculptBase {
  constructor(config = {}) {
    super(config);

    this.primaryStratumIndex = _clampNum(Math.round(Number(config.primaryStratumIndex ?? 1)), 0, 6);
    this.habitatStrata = Array.isArray(config.habitatStrata) && config.habitatStrata.length > 0
      ? [...config.habitatStrata]
      : [
          this.primaryStratumIndex === 0
            ? SUBTERRANEAN_STRATUM_IDS.SURFACE_OVERWORLD
            : 'stratum_' + this.primaryStratumIndex,
        ];

    this.dietCategory = String(config.dietCategory || 'omnivore'); // 'carnivore' | 'herbivore' | 'omnivore' | 'lithovore' | 'mana_parasite' | 'symbiotic_colonial'
    this.trophicTier = _clampNum(Math.round(Number(config.trophicTier ?? 2)), 1, 5);
    this.preyIds = Array.isArray(config.preyIds) ? [...config.preyIds] : [];
    this.predatorIds = Array.isArray(config.predatorIds) ? [...config.predatorIds] : [];
    this.symbioticHostOrPartnerId = config.symbioticHostOrPartnerId || null;

    this.circadianHabit = String(config.circadianHabit || 'subterranean_aseasonal'); // 'diurnal' | 'nocturnal' | 'crepuscular' | 'subterranean_aseasonal' | 'mana_tide_cycle'
    this.activeHoursRange = Array.isArray(config.activeHoursRange) && config.activeHoursRange.length === 2
      ? [Number(config.activeHoursRange[0]), Number(config.activeHoursRange[1])]
      : [0, 24];

    this.magicStoneTier = normalizeGuildAndMagicTier(config.magicStoneTier || 'E', 'E');
    const tierMeta = GUILD_PLATE_RANK_METADATA[this.magicStoneTier];
    this.magicStoneSpec = Object.freeze({
      tier: this.magicStoneTier,
      plateEquivalentZh: tierMeta.plateNameZh,
      coreItemId: config.magicStoneCoreId || ('magic_stone_core_' + this.magicStoneTier.toLowerCase()),
      baseValueGold: Number(config.magicStoneValueGold ?? tierMeta.baseMagicStoneGold),
      manaPurityPct: _clampNum(Number(config.manaPurityPct ?? (42 + tierMeta.order * 7)), 10, 100),
      intactDropBaseDc: _clampNum(Number(config.intactCoreDc ?? (9 + tierMeta.order * 2)), 6, 26),
    });

    // Ecological Counterplay Rules (e.g. Living Armor -> smoke/hot_water; Slime -> blunt/freeze; Mandrake -> soundproof; Cockatrice -> mirror_shield)
    this.ecologicalWeaknesses = (Array.isArray(config.ecologicalWeaknesses) ? config.ecologicalWeaknesses : []).map(
      (wk, idx) =>
        Object.freeze({
          id: String(wk.id || (this.id + '_eco_weakness_' + (idx + 1))),
          mechanismType: String(wk.mechanismType || 'environmental_counter'),
          triggerTags: Array.isArray(wk.triggerTags)
            ? [...wk.triggerTags]
            : (wk.triggerTag ? [String(wk.triggerTag)] : []),
          requiredToolOrElement: String(wk.requiredToolOrElement || ''),
          checkSkill: wk.checkSkill ? String(wk.checkSkill) : null,
          checkDc: Number(wk.checkDc ?? 12),
          damageMultiplier: Number(wk.damageMultiplier ?? 1.45),
          disablesAbilityId: wk.disablesAbilityId ? String(wk.disablesAbilityId) : null,
          bonusDissectionMod: Number(wk.bonusDissectionMod ?? 4),
          preservesIntactIngredients: Boolean(wk.preservesIntactIngredients ?? true),
          effectSummaryZh: String(wk.effectSummaryZh || '利用生态习性瓦解魔物防御'),
        })
    );

    // Harvestable Dungeon-Meshi Culinary Anatomy Parts
    this.culinaryAnatomyParts = (Array.isArray(config.culinaryAnatomyParts) ? config.culinaryAnatomyParts : []).map(
      (pt, idx) =>
        Object.freeze({
          partId: String(pt.partId || (this.id + '_part_' + (idx + 1))),
          nameZh: String(pt.nameZh || '魔物可食部位'),
          ingredientId: String(pt.ingredientId || pt.partId || (this.id + '_meat')),
          anatomicalRegion: String(pt.anatomicalRegion || 'torso'),
          baseYield: Math.max(1, Math.round(Number(pt.baseYield ?? 1))),
          maxYield: Math.max(1, Math.round(Number(pt.maxYield ?? 3))),
          minDissectionDc: _clampNum(Number(pt.minDissectionDc ?? 10), 4, 28),
          primeCutDc: _clampNum(Number(pt.primeCutDc ?? (Number(pt.minDissectionDc ?? 10) + 5)), 6, 30),
          requiresEcologicalCounter: Boolean(pt.requiresEcologicalCounter ?? false),
          requiresDetoxOrPrep: Boolean(pt.requiresDetoxOrPrep ?? false),
          prepMethodHint: String(pt.prepMethodHint || 'standard_butchery'),
          flavorProfileZh: String(pt.flavorProfileZh || '肉质紧实富含魔素鲜味'),
          spoilageHours: Math.max(1, Number(pt.spoilageHours ?? 24)),
        })
    );
  }

  isCircadianActiveAt(hourOfDay = 12, isSubterranean = null) {
    const underground = isSubterranean !== null ? Boolean(isSubterranean) : this.primaryStratumIndex >= 2;
    if (this.circadianHabit === 'subterranean_aseasonal') return true;
    const h = ((Number(hourOfDay) % 24) + 24) % 24;
    if (this.circadianHabit === 'diurnal') return underground ? h >= 7 && h <= 20 : h >= 6 && h < 19;
    if (this.circadianHabit === 'nocturnal') return h >= 19 || h < 6;
    if (this.circadianHabit === 'crepuscular') return (h >= 5 && h <= 8) || (h >= 17 && h <= 20);
    const [startH, endH] = this.activeHoursRange;
    return startH <= endH ? (h >= startH && h <= endH) : (h >= startH || h <= endH);
  }

  evaluateEcologicalWeaknessTrigger(actionContext = {}) {
    const incomingTags = new Set(
      [
        ...(Array.isArray(actionContext.tags) ? actionContext.tags : []),
        actionContext.element,
        actionContext.toolId,
        actionContext.mechanismType,
      ]
        .filter(Boolean)
        .map((t) => String(t).trim().toLowerCase())
    );
    const skillRoll = Number(actionContext.skillRoll ?? 15);
    const matched = [];

    for (const wk of this.ecologicalWeaknesses) {
      const reqLower = wk.requiredToolOrElement.toLowerCase();
      const tagHit =
        incomingTags.has(wk.mechanismType.toLowerCase()) ||
        (reqLower && incomingTags.has(reqLower)) ||
        wk.triggerTags.some((tg) => incomingTags.has(String(tg).toLowerCase()));
      if (!tagHit) continue;

      const checkPassed = !wk.checkSkill || skillRoll >= wk.checkDc;
      matched.push({
        weaknessId: wk.id,
        mechanismType: wk.mechanismType,
        checkSkill: wk.checkSkill,
        checkDc: wk.checkDc,
        checkPassed,
        effectiveDamageMultiplier: checkPassed ? wk.damageMultiplier : 1.1,
        disabledAbilityId: checkPassed ? wk.disablesAbilityId : null,
        bonusDissectionMod: checkPassed ? wk.bonusDissectionMod : 0,
        preservesIntactIngredients: checkPassed && wk.preservesIntactIngredients,
        effectSummaryZh: wk.effectSummaryZh,
      });
    }

    const bestMult = matched.reduce((acc, m) => Math.max(acc, m.effectiveDamageMultiplier), 1.0);
    const totalDissectionBonus = matched.reduce((acc, m) => acc + m.bonusDissectionMod, 0);
    return {
      triggered: matched.length > 0,
      allChecksPassed: matched.length > 0 && matched.every((m) => m.checkPassed),
      effectiveDamageMultiplier: Math.round(bestMult * 100) / 100,
      bonusDissectionMod: totalDissectionBonus,
      disabledAbilities: matched.map((m) => m.disabledAbilityId).filter(Boolean),
      matchedWeaknesses: matched,
    };
  }

  getHarvestableCulinaryParts(dissectionRoll = 12, context = {}) {
    const isObjArg = dissectionRoll !== null && typeof dissectionRoll === 'object';
    const ctx = isObjArg ? dissectionRoll : (context || {});
    const rawRoll = isObjArg ? Number(dissectionRoll.roll ?? 12) : Number(dissectionRoll ?? 12);
    const ecoCounterUsed = Boolean(ctx.usedEcologicalWeakness ?? ctx.ecologicalCounterApplied ?? false);
    const ecoBonus = ecoCounterUsed
      ? Number(ctx.ecologicalDissectionBonus ?? (this.ecologicalWeaknesses[0]?.bonusDissectionMod || 4))
      : 0;
    const knifeBonus = Number(ctx.knifeQualityBonus ?? 0);
    const crushedByAcidOrFire = Boolean(ctx.ruinedByWrongDamage ?? false);
    const effectiveRoll = rawRoll + ecoBonus + knifeBonus - (crushedByAcidOrFire ? 6 : 0);

    const harvestedParts = [];
    for (const part of this.culinaryAnatomyParts) {
      if (part.requiresEcologicalCounter && !ecoCounterUsed && effectiveRoll < part.primeCutDc + 3) {
        continue;
      }
      if (effectiveRoll < part.minDissectionDc) {
        continue;
      }
      const isPrime = effectiveRoll >= part.primeCutDc && !crushedByAcidOrFire;
      const overMargin = Math.max(0, effectiveRoll - part.minDissectionDc);
      const yieldSpan = Math.max(0, part.maxYield - part.baseYield);
      const bonusQty = yieldSpan > 0 ? Math.min(yieldSpan, Math.floor(overMargin / 4)) : 0;
      const quantity = Math.max(1, part.baseYield + bonusQty);

      harvestedParts.push({
        partId: part.partId,
        ingredientId: part.ingredientId,
        nameZh: part.nameZh,
        quantity,
        cutQuality: isPrime ? 'prime_gourmet_cut' : 'standard_cut',
        requiresDetoxOrPrep: part.requiresDetoxOrPrep,
        prepMethodHint: part.prepMethodHint,
        flavorProfileZh: part.flavorProfileZh,
        spoilageHours: part.spoilageHours,
      });
    }

    const coreIntact = !crushedByAcidOrFire && effectiveRoll >= this.magicStoneSpec.intactDropBaseDc;
    const magicStoneDrop = {
      dropped: coreIntact || effectiveRoll >= this.magicStoneSpec.intactDropBaseDc - 3,
      intact: coreIntact,
      tier: this.magicStoneSpec.tier,
      coreItemId: this.magicStoneSpec.coreItemId,
      plateEquivalentZh: this.magicStoneSpec.plateEquivalentZh,
      estimatedGoldValue: coreIntact
        ? this.magicStoneSpec.baseValueGold
        : Math.round(this.magicStoneSpec.baseValueGold * 0.35),
    };

    return {
      monsterId: this.id,
      monsterNameZh: this.name,
      rawDissectionRoll: rawRoll,
      effectiveDissectionRoll: effectiveRoll,
      ecologicalBonusApplied: ecoBonus,
      magicStoneDrop,
      harvestedParts,
      totalPartsCount: harvestedParts.reduce((sum, p) => sum + p.quantity, 0),
    };
  }
}

/**
 * 12. Dungeon-Meshi Subterranean Continuous Terrain & Ecological Stratum Biome Base Class
 *     ('SubterraneanStratumBiomeBase')
 *     Replaces flat box dungeon rooms with continuous subterranean heightfields: grassy slopes,
 *     karst stalactite terraces, underground river channels, sunken lakes, and magma rifts.
 */
export class SubterraneanStratumBiomeBase extends BiomeAndLandformBase {
  constructor(config = {}) {
    super(config);

    this.stratumIndex = _clampNum(Math.round(Number(config.stratumIndex ?? 1)), 1, 6);
    this.stratumId = String(config.stratumId || this.id || ('stratum_' + this.stratumIndex));
    this.nominalDepthBelowSurfaceM = Number(config.nominalDepthBelowSurfaceM ?? (-22 * this.stratumIndex));

    this.terrainMorphology = Object.freeze({
      baseFloorY: Number(config.terrainMorphology?.baseFloorY ?? 0.0),
      ceilingSpanM: Math.max(8.0, Number(config.terrainMorphology?.ceilingSpanM ?? 22.0)),
      hillAmplitudeM: Math.max(0.5, Number(config.terrainMorphology?.hillAmplitudeM ?? 4.8)),
      terraceStepHeightM: Math.max(0.4, Number(config.terrainMorphology?.terraceStepHeightM ?? 1.6)),
      terraceBlendWeight: _clampNum(Number(config.terrainMorphology?.terraceBlendWeight ?? 0.48), 0, 1),
      stalactiteDensity: _clampNum(Number(config.terrainMorphology?.stalactiteDensity ?? 0.35), 0, 1),
      riverChannelWidthM: Math.max(0, Number(config.terrainMorphology?.riverChannelWidthM ?? 5.4)),
      riverDepthM: Math.max(0, Number(config.terrainMorphology?.riverDepthM ?? 1.85)),
      waterSurfaceOffsetM: Number(config.terrainMorphology?.waterSurfaceOffsetM ?? -0.45),
      sunkenLakeThreshold: _clampNum(Number(config.terrainMorphology?.sunkenLakeThreshold ?? 0.22), 0, 0.8),
      hasLavaRift: Boolean(config.terrainMorphology?.hasLavaRift ?? (this.stratumIndex >= 6)),
      lavaRiftWidthM: Math.max(0, Number(config.terrainMorphology?.lavaRiftWidthM ?? 4.2)),
    });

    this.lightingProfile = Object.freeze({
      mode: String(
        config.lightingProfile?.mode ||
          (this.stratumIndex <= 2 ? 'skylight_shafts' : this.stratumIndex <= 5 ? 'bioluminescent_giant_fungi' : 'magma_upglow')
      ),
      skylightShaftProbability: _clampNum(
        Number(config.lightingProfile?.skylightShaftProbability ?? (this.stratumIndex <= 2 ? 0.65 : 0.08)),
        0,
        1
      ),
      skylightWarmHex: config.lightingProfile?.skylightWarmHex ?? 0xebe0c5,
      bioColdPrimaryHex: config.lightingProfile?.bioColdPrimaryHex ?? 0x5ea8a2,
      bioColdSecondaryHex: config.lightingProfile?.bioColdSecondaryHex ?? 0x6b88b5,
      magmaUpglowHex: config.lightingProfile?.magmaUpglowHex ?? 0xd96532,
      ambientLux: _clampNum(Number(config.lightingProfile?.ambientLux ?? 0.34), 0.05, 1.0),
      fogHex: config.lightingProfile?.fogHex ?? 0x26333d,
      fogDensity: _clampNum(Number(config.lightingProfile?.fogDensity ?? 0.012), 0.001, 0.08),
    });

    this.floraAndWaterWeights = Object.freeze({
      grassCoverWeight: _clampNum(Number(config.floraAndWaterWeights?.grassCoverWeight ?? (this.stratumIndex <= 3 ? 0.68 : 0.15)), 0, 1),
      mossAndFernWeight: _clampNum(Number(config.floraAndWaterWeights?.mossAndFernWeight ?? 0.62), 0, 1),
      giantMushroomWeight: _clampNum(Number(config.floraAndWaterWeights?.giantMushroomWeight ?? (this.stratumIndex === 4 ? 0.88 : 0.32)), 0, 1),
      stalagmiteWeight: _clampNum(Number(config.floraAndWaterWeights?.stalagmiteWeight ?? 0.42), 0, 1),
      springWaterWeight: _clampNum(Number(config.floraAndWaterWeights?.springWaterWeight ?? 0.54), 0, 1),
      sunkenReedWeight: _clampNum(Number(config.floraAndWaterWeights?.sunkenReedWeight ?? 0.36), 0, 1),
      thermalVentWeight: _clampNum(Number(config.floraAndWaterWeights?.thermalVentWeight ?? (this.stratumIndex >= 6 ? 0.82 : 0.05)), 0, 1),
    });
  }

  sampleSubterraneanHeightAndMoisture(lx, lz, seed = 0) {
    const x = Number(lx || 0);
    const z = Number(lz || 0);
    const seedSalt = hashSeedString32(String(seed) + '::' + this.stratumId);
    const tm = this.terrainMorphology;

    const macroWave = sampleDeterministicFbm2D(x, z, seedSalt, 4, 0.018);
    const detailWave = sampleDeterministicFbm2D(x + 137.5, z - 91.2, seedSalt ^ 0x5a3c91, 3, 0.055);
    const rawHill = (macroWave * 0.78 + detailWave * 0.22) * tm.hillAmplitudeM;

    // Blend smooth meadow hillsides with stepped travertine / karst stalactite terraces
    const steppedHill = Math.round(rawHill / tm.terraceStepHeightM) * tm.terraceStepHeightM;
    let floorOffset = rawHill * (1.0 - tm.terraceBlendWeight) + steppedHill * tm.terraceBlendWeight;

    // Meandering underground river channel or volcanic magma rift
    const riverSpineZ = Math.sin(x * 0.022 + (seedSalt & 63) * 0.1) * 14.0 + Math.cos(x * 0.009) * 8.0;
    const distToChannel = Math.abs(z - riverSpineZ);

    let isRiverChannel = false;
    let isLavaRift = false;
    if (tm.hasLavaRift && tm.lavaRiftWidthM > 0 && distToChannel <= tm.lavaRiftWidthM) {
      const riftT = 1.0 - distToChannel / tm.lavaRiftWidthM;
      floorOffset -= (tm.riverDepthM + 1.4) * (riftT * riftT);
      isLavaRift = riftT > 0.32;
    } else if (!tm.hasLavaRift && tm.riverChannelWidthM > 0 && distToChannel <= tm.riverChannelWidthM) {
      const bankT = 1.0 - distToChannel / tm.riverChannelWidthM;
      floorOffset -= tm.riverDepthM * (bankT * (2.0 - bankT));
      isRiverChannel = bankT > 0.28;
    }

    const heightY = Math.round((tm.baseFloorY + floorOffset) * 1000) / 1000;
    const waterTableY = tm.baseFloorY + tm.waterSurfaceOffsetM;
    const waterDepthM = !tm.hasLavaRift && heightY < waterTableY ? Math.round((waterTableY - heightY) * 1000) / 1000 : 0;
    const basinNoise = (sampleDeterministicFbm2D(x - 410, z + 280, seedSalt ^ 0x19d7, 3, 0.014) + 1) * 0.5;
    const isSunkenLake = !isRiverChannel && !isLavaRift && waterDepthM > 0.25 && basinNoise < (0.5 + tm.sunkenLakeThreshold * 0.4);

    // Ceiling stalactite vault profile
    const vaultArch = sampleDeterministicFbm2D(x * 0.8, z * 0.8, seedSalt ^ 0x77b1, 3, 0.024) * 3.2;
    const stalactiteDrop = tm.stalactiteDensity * Math.max(0, detailWave) * 2.6;
    const ceilingY = Math.round((tm.baseFloorY + tm.ceilingSpanM + vaultArch - stalactiteDrop) * 1000) / 1000;
    const headroomM = Math.max(3.5, Math.round((ceilingY - heightY) * 1000) / 1000);

    // Continuous moisture & temperature
    const baseMoist = (this.moistureRange[0] + this.moistureRange[1]) * 0.5;
    const riverMoistBoost = !tm.hasLavaRift && distToChannel < tm.riverChannelWidthM * 2.4
      ? (1.0 - distToChannel / (tm.riverChannelWidthM * 2.4)) * 0.34
      : 0;
    const moisture = Math.round(
      _clampNum(baseMoist + riverMoistBoost + (waterDepthM > 0 ? 0.32 : 0) + detailWave * 0.12 - (isLavaRift ? 0.45 : 0), 0.02, 1.0) * 1000
    ) / 1000;

    const baseTemp = (this.temperatureRange[0] + this.temperatureRange[1]) * 0.5;
    const temperature = Math.round(
      _clampNum(baseTemp + (isLavaRift ? 0.42 : 0) - (waterDepthM > 0 ? 0.08 : 0), 0.0, 1.0) * 1000
    ) / 1000;

    // Identify landform tag for causal building & ecological placement
    const localSlopeApprox = Math.abs(rawHill - steppedHill);
    const isTerraceFlat = !isRiverChannel && !isSunkenLake && !isLavaRift && waterDepthM <= 0 && localSlopeApprox <= tm.terraceStepHeightM * 0.45;
    let landformTag = 'grassy_subterranean_slope';
    if (isLavaRift) landformTag = 'magma_fissure_rift';
    else if (isRiverChannel) landformTag = 'underground_river_channel';
    else if (isSunkenLake) landformTag = 'sunken_subterranean_lake';
    else if (!tm.hasLavaRift && distToChannel <= tm.riverChannelWidthM * 1.65) landformTag = 'underground_riverbank';
    else if (isTerraceFlat) landformTag = 'stalactite_karst_terrace';

    const lightSample = this.resolveSubterraneanLightingAt(x, z, seedSalt);

    return {
      stratumId: this.stratumId,
      stratumIndex: this.stratumIndex,
      heightY,
      ceilingY,
      headroomM,
      waterTableY: Math.round(waterTableY * 1000) / 1000,
      waterDepthM,
      moisture,
      temperature,
      landformTag,
      isRiverChannel,
      isSunkenLake,
      isLavaRift,
      isTerraceFlat,
      skylightIntensity: lightSample.skylightIntensity,
      bioluminescentIntensity: lightSample.bioluminescentIntensity,
      dominantLightHex: lightSample.dominantLightHex,
      floraWeights: {
        grass: Math.round(this.floraAndWaterWeights.grassCoverWeight * (waterDepthM > 0 ? 0 : 1) * (0.6 + moisture * 0.4) * 100) / 100,
        mossAndFern: Math.round(this.floraAndWaterWeights.mossAndFernWeight * moisture * 100) / 100,
        giantFungi: Math.round(this.floraAndWaterWeights.giantMushroomWeight * (0.5 + lightSample.bioluminescentIntensity * 0.5) * 100) / 100,
        sunkenReeds: waterDepthM > 0 && waterDepthM < 1.1 ? this.floraAndWaterWeights.sunkenReedWeight : 0,
      },
    };
  }

  resolveSubterraneanLightingAt(lx, lz, seed = 0) {
    const seedSalt = typeof seed === 'number' ? seed : hashSeedString32(String(seed));
    const shaftField = (sampleDeterministicFbm2D(lx, lz, seedSalt ^ 0x31f4, 2, 0.032) + 1) * 0.5;
    const shaftCutoff = 1.0 - this.lightingProfile.skylightShaftProbability * 0.55;
    const skylightIntensity = shaftField > shaftCutoff
      ? Math.round(_clampNum((shaftField - shaftCutoff) / Math.max(0.08, 1.0 - shaftCutoff), 0, 1) * 1000) / 1000
      : 0;
    const bioField = (sampleDeterministicFbm2D(lx + 71, lz - 53, seedSalt ^ 0x62a9, 3, 0.04) + 1) * 0.5;
    const bioluminescentIntensity = Math.round(
      _clampNum(bioField * (0.45 + this.floraAndWaterWeights.giantMushroomWeight * 0.65), 0.08, 1.0) * 1000
    ) / 1000;

    const dominantLightHex =
      this.lightingProfile.mode === 'magma_upglow'
        ? this.lightingProfile.magmaUpglowHex
        : skylightIntensity >= 0.35
          ? this.lightingProfile.skylightWarmHex
          : this.lightingProfile.bioColdPrimaryHex;

    return {
      mode: this.lightingProfile.mode,
      skylightIntensity,
      bioluminescentIntensity,
      ambientLux: this.lightingProfile.ambientLux,
      dominantLightHex,
      fogHex: this.lightingProfile.fogHex,
    };
  }
}

/**
 * 13. Labyrinth Inhabited Subterranean House & Hamlet Building Base Class
 *     ('LabyrinthInhabitedStructureBase')
 *     Places full 3D micro-voxel enterable dwellings on subterranean terraces & riverbanks
 *     with mandatory >= 2.4m (-2.4m) anti-floating stone foundation plinths, hearth smoke,
 *     warm window glow, and readable left-behind adventurer/resident journals.
 */
export class LabyrinthInhabitedStructureBase extends ArchitecturalBuildingBase {
  constructor(config = {}) {
    super({
      voxelSize: config.voxelSize ?? 0.20,
      stories: config.stories ?? 1,
      hasDormers: config.hasDormers ?? false,
      hasChimney: config.hasChimney ?? true,
      ...config,
    });

    this.structureArchetype = String(
      config.structureArchetype || LABYRINTH_INHABITED_STRUCTURE_TYPES.SEMI_SUNKEN_STONE_TIMBER_COTTAGE
    );
    this.compatibleStrata = Array.isArray(config.compatibleStrata) && config.compatibleStrata.length > 0
      ? [...config.compatibleStrata]
      : [1, 2, 3, 4];
    this.requiresRiverbank = Boolean(
      config.requiresRiverbank ??
        (this.structureArchetype === LABYRINTH_INHABITED_STRUCTURE_TYPES.UNDERGROUND_RIVER_WATERMILL)
    );

    // Mandatory >= 2.4m (-2.4m) anti-floating masonry foundation skirt for sloped subterranean terraces!
    this.foundationSkirtDepthM = Math.max(2.4, Number(config.foundationSkirtDepthM ?? 2.4));
    this.footprintWidthM = Math.max(4.4, Number(config.footprintWidthM ?? 7.6));
    this.footprintDepthM = Math.max(4.4, Number(config.footprintDepthM ?? 6.8));
    this.wallHeightM = Math.max(2.8, Number(config.wallHeightM ?? 3.6));
    this.doorSide = String(config.doorSide || '+z');
    this.isEnterableInterior = config.isEnterableInterior !== false;

    const halfW = this.footprintWidthM * 0.5;
    const halfD = this.footprintDepthM * 0.5;
    const wallThickM = Math.max(0.36, this.voxelSize * 2);

    this.interiorSpaceSpec = Object.freeze({
      isEnterableInterior: this.isEnterableInterior,
      localMinX: Math.round((-halfW + wallThickM) * 100) / 100,
      localMaxX: Math.round((halfW - wallThickM) * 100) / 100,
      localMinZ: Math.round((-halfD + wallThickM) * 100) / 100,
      localMaxZ: Math.round((halfD - wallThickM) * 100) / 100,
      floorLocalY: 0.0,
      ceilingLocalY: Math.round((this.wallHeightM - 0.2) * 100) / 100,
      doorwayWidthM: 1.25,
      doorSide: this.doorSide,
    });

    this.hearthAndLightingSpec = Object.freeze({
      hasHearthChimneySmoke: config.hearthAndLightingSpec?.hasHearthChimneySmoke !== false,
      hasWarmWindowGlow: config.hearthAndLightingSpec?.hasWarmWindowGlow !== false,
      hasCookingPotStation: Boolean(
        config.hearthAndLightingSpec?.hasCookingPotStation ??
          (this.structureArchetype === LABYRINTH_INHABITED_STRUCTURE_TYPES.MONSTER_CHEF_HUNTER_SAFEHOUSE ||
            this.structureArchetype === LABYRINTH_INHABITED_STRUCTURE_TYPES.SUBTERRANEAN_GOLDEN_COUNTRY_FARMHOUSE)
      ),
      hearthLocalOffset: Object.freeze({
        x: Number(config.hearthAndLightingSpec?.hearthLocalOffset?.x ?? (-halfW + wallThickM + 0.65)),
        y: Number(config.hearthAndLightingSpec?.hearthLocalOffset?.y ?? 0.35),
        z: Number(config.hearthAndLightingSpec?.hearthLocalOffset?.z ?? (-halfD + wallThickM + 0.65)),
      }),
      chimneySmokeLocalOffset: Object.freeze({
        x: Number(config.hearthAndLightingSpec?.chimneySmokeLocalOffset?.x ?? (-halfW + 0.55)),
        y: Number(config.hearthAndLightingSpec?.chimneySmokeLocalOffset?.y ?? (this.wallHeightM + 2.1)),
        z: Number(config.hearthAndLightingSpec?.chimneySmokeLocalOffset?.z ?? (-halfD + 0.55)),
      }),
      warmWindowGlowHex: config.hearthAndLightingSpec?.warmWindowGlowHex ?? 0xebaa52,
      hearthEmberHex: config.hearthAndLightingSpec?.hearthEmberHex ?? 0xd96b34,
      interiorLightIntensity: Number(config.hearthAndLightingSpec?.interiorLightIntensity ?? 1.65),
      interiorLightRadiusM: Number(config.hearthAndLightingSpec?.interiorLightRadiusM ?? 9.5),
    });

    const defaultJournal = {
      slotId: this.id + '_journal_desk_01',
      titleZh: this.name + '遗留手记',
      authorRoleZh: '先遣迷宫探索者',
      localOffset: { x: Math.round((halfW - wallThickM - 0.85) * 100) / 100, y: 0.88, z: 0.0 },
      linkedSagaNodeId: config.linkedSagaNodeId || null,
      unlockedRecipeId: config.unlockedRecipeId || null,
      deductionExhibitId: config.deductionExhibitId || null,
      excerptZh: String(config.defaultJournalExcerptZh || '壁炉余温尚存，木桌上留着记载本层魔物习性与料理火候的羊皮手记。'),
    };

    const rawJournals = Array.isArray(config.leftBehindJournals) && config.leftBehindJournals.length > 0
      ? config.leftBehindJournals
      : [defaultJournal];

    this.leftBehindJournals = Object.freeze(
      rawJournals.map((jn, idx) =>
        Object.freeze({
          slotId: String(jn.slotId || (this.id + '_journal_' + (idx + 1))),
          titleZh: String(jn.titleZh || (this.name + '手记')),
          authorRoleZh: String(jn.authorRoleZh || '迷宫栖居者'),
          localOffset: Object.freeze({
            x: Number(jn.localOffset?.x ?? defaultJournal.localOffset.x),
            y: Number(jn.localOffset?.y ?? 0.88),
            z: Number(jn.localOffset?.z ?? 0.0),
          }),
          linkedSagaNodeId: jn.linkedSagaNodeId || null,
          unlockedRecipeId: jn.unlockedRecipeId || null,
          deductionExhibitId: jn.deductionExhibitId || null,
          excerptZh: String(jn.excerptZh || defaultJournal.excerptZh),
        })
      )
    );
  }

  _rotateLocalOffset(off, cosY, sinY, wx, wy, wz) {
    return {
      x: Math.round((wx + off.x * cosY + off.z * sinY) * 1000) / 1000,
      y: Math.round((wy + off.y) * 1000) / 1000,
      z: Math.round((wz - off.x * sinY + off.z * cosY) * 1000) / 1000,
    };
  }

  getStructureFootprintAndJournalAnchor(worldPlacement = {}) {
    const wx = Number(worldPlacement.x ?? 0);
    const wy = Number(worldPlacement.y ?? 0);
    const wz = Number(worldPlacement.z ?? 0);
    const rotY = Number(worldPlacement.rotationY ?? 0);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);

    const halfW = this.footprintWidthM * 0.5;
    const halfD = this.footprintDepthM * 0.5;
    const aabbHalfX = Math.abs(halfW * cosY) + Math.abs(halfD * sinY);
    const aabbHalfZ = Math.abs(halfW * sinY) + Math.abs(halfD * cosY);

    const doorLocal =
      this.doorSide === '-z'
        ? { x: 0, y: 0, z: -halfD }
        : this.doorSide === '+x'
          ? { x: halfW, y: 0, z: 0 }
          : this.doorSide === '-x'
            ? { x: -halfW, y: 0, z: 0 }
            : { x: 0, y: 0, z: halfD };

    const journalAnchors = this.leftBehindJournals.map((jn) => ({
      slotId: jn.slotId,
      titleZh: jn.titleZh,
      authorRoleZh: jn.authorRoleZh,
      linkedSagaNodeId: jn.linkedSagaNodeId,
      unlockedRecipeId: jn.unlockedRecipeId,
      deductionExhibitId: jn.deductionExhibitId,
      excerptZh: jn.excerptZh,
      localOffset: { ...jn.localOffset },
      worldPos: this._rotateLocalOffset(jn.localOffset, cosY, sinY, wx, wy, wz),
    }));

    return {
      structureId: this.id,
      structureArchetype: this.structureArchetype,
      isEnterableInterior: this.isEnterableInterior,
      foundationSkirtDepthM: this.foundationSkirtDepthM,
      foundationBottomLocalY: -this.foundationSkirtDepthM,
      foundationBottomWorldY: Math.round((wy - this.foundationSkirtDepthM) * 1000) / 1000,
      footprintBoundsWorld: {
        minX: Math.round((wx - aabbHalfX) * 1000) / 1000,
        maxX: Math.round((wx + aabbHalfX) * 1000) / 1000,
        minY: Math.round((wy - this.foundationSkirtDepthM) * 1000) / 1000,
        maxY: Math.round((wy + this.wallHeightM + 2.4) * 1000) / 1000,
        minZ: Math.round((wz - aabbHalfZ) * 1000) / 1000,
        maxZ: Math.round((wz + aabbHalfZ) * 1000) / 1000,
      },
      walkableInteriorLocal: { ...this.interiorSpaceSpec },
      doorwayThresholdWorld: this._rotateLocalOffset(doorLocal, cosY, sinY, wx, wy, wz),
      hearthWorldPos: this._rotateLocalOffset(this.hearthAndLightingSpec.hearthLocalOffset, cosY, sinY, wx, wy, wz),
      chimneySmokeWorldPos: this._rotateLocalOffset(
        this.hearthAndLightingSpec.chimneySmokeLocalOffset,
        cosY,
        sinY,
        wx,
        wy,
        wz
      ),
      hasHearthChimneySmoke: this.hearthAndLightingSpec.hasHearthChimneySmoke,
      hasWarmWindowGlow: this.hearthAndLightingSpec.hasWarmWindowGlow,
      hasCookingPotStation: this.hearthAndLightingSpec.hasCookingPotStation,
      primaryJournalAnchor: journalAnchors[0] || null,
      journalAnchors,
    };
  }

  evaluateCausalTerracePlacement(stratumBiome, lx, lz, seed = 0) {
    if (!stratumBiome || typeof stratumBiome.sampleSubterraneanHeightAndMoisture !== 'function') {
      return { valid: false, reason: 'invalid_stratum_biome' };
    }
    const halfW = this.footprintWidthM * 0.5;
    const halfD = this.footprintDepthM * 0.5;
    const sampleCoords = [
      [lx, lz],
      [lx - halfW, lz - halfD],
      [lx + halfW, lz - halfD],
      [lx - halfW, lz + halfD],
      [lx + halfW, lz + halfD],
    ];
    const samples = sampleCoords.map(([sx, sz]) => stratumBiome.sampleSubterraneanHeightAndMoisture(sx, sz, seed));
    const center = samples[0];

    if (center.isLavaRift || samples.some((s) => s.isLavaRift)) {
      return { valid: false, reason: 'blocked_by_lava_rift' };
    }
    if (!this.requiresRiverbank && samples.some((s) => s.waterDepthM > 0.35)) {
      return { valid: false, reason: 'submerged_in_deep_water' };
    }
    const nearWater = samples.some((s) => s.isRiverChannel || s.landformTag === 'underground_riverbank' || s.waterDepthM > 0.05);
    if (this.requiresRiverbank && !nearWater) {
      return { valid: false, reason: 'watermill_requires_underground_riverbank' };
    }

    const minCornerY = Math.min(...samples.map((s) => s.heightY));
    const maxCornerY = Math.max(...samples.map((s) => s.heightY));
    const reliefM = maxCornerY - minCornerY;
    const anchorFloorY = Math.round((maxCornerY + 0.15) * 1000) / 1000;
    const zeroFloatingGuaranteed = anchorFloorY - this.foundationSkirtDepthM <= minCornerY - 0.05;

    return {
      valid: zeroFloatingGuaranteed && center.headroomM >= this.wallHeightM + 2.6,
      anchorFloorY,
      minCornerY,
      maxCornerY,
      slopeReliefM: Math.round(reliefM * 1000) / 1000,
      zeroFloatingGuaranteed,
      landformTag: center.landformTag,
    };
  }
}

/**
 * 14. Dungeon-Meshi Monster Culinary Ingredient Prep, Pot Heat & Companion Tasting Base Class
 *     ('MonsterCulinaryIngredientAndDishBase')
 */
export class MonsterCulinaryIngredientAndDishBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    this.entryKind = String(config.entryKind || 'dish'); // 'ingredient' | 'dish' | 'combo_feast'
    this.sourceMonsterIds = Array.isArray(config.sourceMonsterIds) ? [...config.sourceMonsterIds] : [];
    this.anatomicalPartId = config.anatomicalPartId ? String(config.anatomicalPartId) : null;

    this.prepRequirements = Object.freeze(
      (Array.isArray(config.prepRequirements) ? config.prepRequirements : []).map((pr, idx) =>
        Object.freeze({
          stepId: String(pr.stepId || (this.id + '_prep_' + (idx + 1))),
          method: String(pr.method || 'detoxify'), // 'detoxify' | 'deshell' | 'sun_dry' | 'acid_neutralize' | 'bloodlet' | 'parboil' | 'mute_earplugs'
          labelZh: String(pr.labelZh || '魔物食材预处理'),
          checkSkill: String(pr.checkSkill || '求生'),
          checkDc: _clampNum(Number(pr.checkDc ?? 12), 5, 28),
          mandatoryForEdibility: pr.mandatoryForEdibility !== false,
          failurePenaltyType: String(pr.failurePenaltyType || 'mild_stomach_ache'),
          failureDescZh: String(pr.failureDescZh || '去毒未净残留微麻涩味，营养增益减半'),
        })
      )
    );

    this.cookwareAndHeatSpec = Object.freeze({
      cookwareType: String(config.cookwareAndHeatSpec?.cookwareType || 'iron_skillet'), // 'iron_skillet' | 'dwarven_stockpot' | 'living_armor_wok' | 'stone_oven' | 'skewered_campfire'
      heatLevel: String(config.cookwareAndHeatSpec?.heatLevel || 'medium_braise'), // 'gentle_simmer' | 'medium_braise' | 'roaring_sear' | 'flash_boil'
      cookDurationSec: Math.max(2, Number(config.cookwareAndHeatSpec?.cookDurationSec ?? 14)),
      requiredIngredients: Object.freeze(
        Array.isArray(config.cookwareAndHeatSpec?.requiredIngredients)
          ? config.cookwareAndHeatSpec.requiredIngredients.map((ing) =>
              Object.freeze({
                ingredientId: String(ing.ingredientId),
                qty: Math.max(1, Math.round(Number(ing.qty ?? 1))),
              })
            )
          : []
      ),
      optionalSeasonings: Object.freeze(
        Array.isArray(config.cookwareAndHeatSpec?.optionalSeasonings)
          ? [...config.cookwareAndHeatSpec.optionalSeasonings]
          : []
      ),
    });

    this.nutritionAndBuffs = Object.freeze({
      caloriesKcal: Math.max(40, Number(config.nutritionAndBuffs?.caloriesKcal ?? 680)),
      satietyRestore: _clampNum(Number(config.nutritionAndBuffs?.satietyRestore ?? 45), 0, 100),
      hpRestore: Math.max(0, Number(config.nutritionAndBuffs?.hpRestore ?? 18)),
      manaRestore: Math.max(0, Number(config.nutritionAndBuffs?.manaRestore ?? 12)),
      durationMinutes: Math.max(1, Number(config.nutritionAndBuffs?.durationMinutes ?? 30)),
      statModifiers: Object.freeze({ ...(config.nutritionAndBuffs?.statModifiers || {}) }),
      resistancesGranted: Object.freeze(
        Array.isArray(config.nutritionAndBuffs?.resistancesGranted)
          ? [...config.nutritionAndBuffs.resistancesGranted]
          : []
      ),
      statusCures: Object.freeze(
        Array.isArray(config.nutritionAndBuffs?.statusCures) ? [...config.nutritionAndBuffs.statusCures] : []
      ),
      wellFedBuffId: String(config.nutritionAndBuffs?.wellFedBuffId || ('buff_meal_' + this.id)),
      wellFedBuffNameZh: String(config.nutritionAndBuffs?.wellFedBuffNameZh || (this.name + '饱腹生机')),
    });

    this.companionTastingHooks = Object.freeze({ ...(config.companionTastingHooks || {}) });
    this.defaultTastingLineZh = String(
      config.defaultTastingLineZh || '虽然原料是迷宫魔物，但经过恰当去毒与火候烹调，意外地鲜香暖胃！'
    );
  }

  evaluatePrepAndCookingOutcome(prepRolls = {}, cookContext = {}) {
    const stepResults = [];
    let failedMandatoryCount = 0;
    let totalPrepMargin = 0;

    for (const step of this.prepRequirements) {
      const provided = typeof prepRolls === 'number'
        ? prepRolls
        : Number(prepRolls[step.stepId] ?? prepRolls[step.method] ?? prepRolls.defaultRoll ?? 14);
      const passed = provided >= step.checkDc;
      if (!passed && step.mandatoryForEdibility) failedMandatoryCount++;
      totalPrepMargin += provided - step.checkDc;
      stepResults.push({
        stepId: step.stepId,
        method: step.method,
        labelZh: step.labelZh,
        roll: provided,
        dc: step.checkDc,
        passed,
        penaltyType: passed ? null : step.failurePenaltyType,
      });
    }

    const cookwareMatch =
      !cookContext.cookwareType || cookContext.cookwareType === this.cookwareAndHeatSpec.cookwareType;
    const heatMatch =
      !cookContext.heatLevel || cookContext.heatLevel === this.cookwareAndHeatSpec.heatLevel;
    const chefBonus = Number(cookContext.chefSkillBonus ?? 0);

    let dishQuality = 'hearty_camp_fare';
    let potencyMult = 1.0;
    if (failedMandatoryCount > 0) {
      dishQuality = 'dubious_monster_stew';
      potencyMult = 0.45;
    } else if (cookwareMatch && heatMatch && totalPrepMargin + chefBonus >= Math.max(3, this.prepRequirements.length * 3)) {
      dishQuality = 'senshi_masterpiece_feast';
      potencyMult = 1.35;
    } else if (!cookwareMatch || !heatMatch) {
      potencyMult = 0.82;
    }

    return {
      dishId: this.id,
      dishNameZh: this.name,
      dishQuality,
      safeToEat: failedMandatoryCount === 0,
      cookwareMatch,
      heatMatch,
      potencyMultiplier: Math.round(potencyMult * 100) / 100,
      stepResults,
      effectiveNutrition: {
        caloriesKcal: Math.round(this.nutritionAndBuffs.caloriesKcal * potencyMult),
        satietyRestore: Math.round(this.nutritionAndBuffs.satietyRestore * potencyMult),
        hpRestore: Math.round(this.nutritionAndBuffs.hpRestore * potencyMult),
        manaRestore: Math.round(this.nutritionAndBuffs.manaRestore * potencyMult),
        durationMinutes: Math.round(this.nutritionAndBuffs.durationMinutes * potencyMult),
        wellFedBuffId: this.nutritionAndBuffs.wellFedBuffId,
        wellFedBuffNameZh: this.nutritionAndBuffs.wellFedBuffNameZh,
        statModifiers: this.nutritionAndBuffs.statModifiers,
        resistancesGranted: failedMandatoryCount === 0 ? this.nutritionAndBuffs.resistancesGranted : [],
      },
    };
  }

  getCompanionTastingReaction(companionId, dishQuality = 'hearty_camp_fare') {
    const hook = this.companionTastingHooks[companionId] || null;
    const qualityBoost = dishQuality === 'senshi_masterpiece_feast' ? 1 : dishQuality === 'dubious_monster_stew' ? -1 : 0;
    if (!hook) {
      return {
        companionId: String(companionId || 'party_member'),
        rating: dishQuality === 'dubious_monster_stew' ? 'reluctant' : 'curious',
        lineZh: this.defaultTastingLineZh,
        moraleDelta: 4 + qualityBoost * 3,
        affinityDelta: 2 + Math.max(0, qualityBoost * 2),
      };
    }
    return {
      companionId,
      rating: String(hook.rating || 'curious'),
      lineZh: String(
        dishQuality === 'dubious_monster_stew' && hook.dubiousLineZh ? hook.dubiousLineZh : hook.lineZh || this.defaultTastingLineZh
      ),
      moraleDelta: Number(hook.moraleDelta ?? 5) + qualityBoost * 3,
      affinityDelta: Number(hook.affinityDelta ?? 3) + qualityBoost * 2,
    };
  }
}

/**
 * 15. Isekai Unidentified Relic, Monster Magic Core & Dimensional Satchel Base Class
 *     ('IsekaiRelicAndGuildArtifactBase')
 *     Models Unidentified Masked State -> True-Eye Appraised State (Blessed / Cursed / Otherworld Hero Relic)
 *     and Adventurer Guild Plate Thresholds ('F' Grey-Iron up to 'SSS' Age-of-Gods Orichalcum).
 */
export class IsekaiRelicAndGuildArtifactBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    this.artifactCategory = String(config.artifactCategory || 'unidentified_relic'); // 'unidentified_relic' | 'monster_magic_core' | 'dimensional_satchel' | 'otherworld_hero_keepsake'
    this.requiredGuildPlateRank = normalizeGuildAndMagicTier(config.requiredGuildPlateRank || 'E', 'E');
    this.appraisalDifficultyDc = _clampNum(Number(config.appraisalDifficultyDc ?? 14), 6, 30);
    this.requiresTrueSightEye = Boolean(config.requiresTrueSightEye ?? false);

    this.unidentifiedMask = Object.freeze({
      maskedNameZh: String(config.unidentifiedMask?.maskedNameZh || '蒙尘的未鉴定迷宫遗物'),
      maskedLoreZh: String(
        config.unidentifiedMask?.maskedLoreZh || '表面覆着迷宫钙化苔垢与微弱魔素封印，需借鉴定真眼或高阶公会鉴定师揭晓真名。'
      ),
      apparentRarity: String(config.unidentifiedMask?.apparentRarity || 'common'),
      disguisedStats: Object.freeze({ ...(config.unidentifiedMask?.disguisedStats || { weightKg: 1.5 }) }),
      suspiciousAuraHintZh: String(config.unidentifiedMask?.suspiciousAuraHintZh || '指尖触碰时传来奇异的异界共鸣脉动'),
    });

    this.revealedTrueState = Object.freeze({
      trueNameZh: String(config.revealedTrueState?.trueNameZh || this.name),
      trueLoreZh: String(config.revealedTrueState?.trueLoreZh || this.lore),
      alignmentAspect: String(config.revealedTrueState?.alignmentAspect || 'blessed'), // 'blessed' | 'cursed' | 'isekai_hero_relic' | 'ancient_golden_kingdom'
      trueRarity: String(config.revealedTrueState?.trueRarity || 'rare'),
      trueStats: Object.freeze({ ...(config.revealedTrueState?.trueStats || {}) }),
      passivePowers: Object.freeze(
        Array.isArray(config.revealedTrueState?.passivePowers) ? [...config.revealedTrueState.passivePowers] : []
      ),
      cursePenalty: config.revealedTrueState?.cursePenalty
        ? Object.freeze({ ...config.revealedTrueState.cursePenalty })
        : null,
      curseRemovalRitualId: config.revealedTrueState?.curseRemovalRitualId || null,
      dimensionalCarryBonusKg: Math.max(0, Number(config.revealedTrueState?.dimensionalCarryBonusKg ?? 0)),
      spatialSlotBonus: Math.max(0, Math.round(Number(config.revealedTrueState?.spatialSlotBonus ?? 0))),
      otherworldInscriptionZh: String(config.revealedTrueState?.otherworldInscriptionZh || ''),
    });
  }

  inspectArtifactView(isAppraised = false) {
    const rankMeta = GUILD_PLATE_RANK_METADATA[this.requiredGuildPlateRank];
    if (!isAppraised) {
      return {
        id: this.id,
        artifactCategory: this.artifactCategory,
        isAppraised: false,
        displayNameZh: this.unidentifiedMask.maskedNameZh,
        displayLoreZh: this.unidentifiedMask.maskedLoreZh,
        rarity: this.unidentifiedMask.apparentRarity,
        stats: this.unidentifiedMask.disguisedStats,
        suspiciousAuraHintZh: this.unidentifiedMask.suspiciousAuraHintZh,
        requiredGuildPlateRank: this.requiredGuildPlateRank,
        requiredGuildPlateNameZh: rankMeta.plateNameZh,
      };
    }
    return {
      id: this.id,
      artifactCategory: this.artifactCategory,
      isAppraised: true,
      displayNameZh: this.revealedTrueState.trueNameZh,
      displayLoreZh: this.revealedTrueState.trueLoreZh,
      alignmentAspect: this.revealedTrueState.alignmentAspect,
      rarity: this.revealedTrueState.trueRarity,
      stats: this.revealedTrueState.trueStats,
      passivePowers: this.revealedTrueState.passivePowers,
      isCursed: this.revealedTrueState.alignmentAspect === 'cursed' || Boolean(this.revealedTrueState.cursePenalty),
      cursePenalty: this.revealedTrueState.cursePenalty,
      dimensionalCarryBonusKg: this.revealedTrueState.dimensionalCarryBonusKg,
      spatialSlotBonus: this.revealedTrueState.spatialSlotBonus,
      otherworldInscriptionZh: this.revealedTrueState.otherworldInscriptionZh,
      requiredGuildPlateRank: this.requiredGuildPlateRank,
      requiredGuildPlateNameZh: rankMeta.plateNameZh,
    };
  }

  attemptTrueEyeAppraisal(appraisalContext = {}) {
    const roll = Number(appraisalContext.arcanaRoll ?? appraisalContext.roll ?? 10);
    const hasTrueSight = Boolean(appraisalContext.hasTrueSight ?? appraisalContext.trueEyeActive ?? false);
    const appraiserRank = appraisalContext.appraiserGuildRank
      ? normalizeGuildAndMagicTier(appraisalContext.appraiserGuildRank, 'F')
      : null;
    const guildAutoReveal =
      appraiserRank !== null && compareGuildPlateRanks(appraiserRank, this.requiredGuildPlateRank) >= 1;

    if (this.requiresTrueSightEye && !hasTrueSight && !guildAutoReveal) {
      return {
        appraised: false,
        reason: 'requires_true_sight_or_senior_guild_appraiser',
        appraisalDc: this.appraisalDifficultyDc,
        view: this.inspectArtifactView(false),
      };
    }

    const success = hasTrueSight || guildAutoReveal || roll >= this.appraisalDifficultyDc;
    const view = this.inspectArtifactView(success);
    return {
      appraised: success,
      roll,
      appraisalDc: this.appraisalDifficultyDc,
      alignmentAspect: success ? this.revealedTrueState.alignmentAspect : null,
      curseWarningZh:
        success && view.isCursed
          ? '真眼警示：此遗物缠绕未净诅咒怨念，贸然佩带将触发反噬，需先以圣水或解咒仪式净化！'
          : null,
      view,
    };
  }

  canEquipWithGuildPlate(actorGuildRank = 'F', isAppraised = true, allowUnappraisedRisk = false) {
    const normActor = normalizeGuildAndMagicTier(actorGuildRank, 'F');
    const rankOk = meetsGuildRankRequirement(normActor, this.requiredGuildPlateRank);
    if (!rankOk) {
      return {
        allowed: false,
        reason: 'insufficient_guild_plate_rank',
        actorRank: normActor,
        requiredRank: this.requiredGuildPlateRank,
        requiredPlateNameZh: GUILD_PLATE_RANK_METADATA[this.requiredGuildPlateRank].plateNameZh,
      };
    }
    if (!isAppraised && !allowUnappraisedRisk) {
      return {
        allowed: false,
        reason: 'unidentified_relic_requires_appraisal_or_forced_risk',
        actorRank: normActor,
        requiredRank: this.requiredGuildPlateRank,
      };
    }
    return {
      allowed: true,
      actorRank: normActor,
      requiredRank: this.requiredGuildPlateRank,
      triggersHiddenCurseOnBlindEquip: !isAppraised && (this.revealedTrueState.alignmentAspect === 'cursed'),
    };
  }
}

/**
 * 16. Interconnected Cross-Region & Cross-Stratum Ensemble Saga Thread Node Base Class
 *     ('InterconnectedSagaThreadNodeBase')
 *     Connects surface town rumors, road encounters, appraised otherworld relics, companion meals,
 *     and deep labyrinth cottage journals via causal echo prerequisites and world ripple mutations.
 */
export class InterconnectedSagaThreadNodeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    this.sagaArcId = String(config.sagaArcId || 'saga_golden_belfry_echoes');
    this.chapterOrder = Math.max(1, Math.round(Number(config.chapterOrder ?? 1)));
    this.anchorMedium = String(config.anchorMedium || 'labyrinth_house_journal'); // 'overworld_event' | 'settlement_npc_dialogue' | 'labyrinth_house_journal' | 'appraised_hero_relic' | 'campfire_dish_memory'
    this.regionOrStratumId = String(config.regionOrStratumId || 'stratum_1_sunlit_ruin_meadow');
    this.actorOrObjectId = String(config.actorOrObjectId || this.id);

    const ep = config.echoPrerequisites || {};
    this.echoPrerequisites = Object.freeze({
      requiredFlags: Object.freeze(Array.isArray(ep.requiredFlags) ? [...ep.requiredFlags] : []),
      forbiddenFlags: Object.freeze(Array.isArray(ep.forbiddenFlags) ? [...ep.forbiddenFlags] : []),
      requiredPriorNodeIds: Object.freeze(Array.isArray(ep.requiredPriorNodeIds) ? [...ep.requiredPriorNodeIds] : []),
      anyOfNodeIds: Object.freeze(Array.isArray(ep.anyOfNodeIds) ? [...ep.anyOfNodeIds] : []),
      requiredExhibitIds: Object.freeze(Array.isArray(ep.requiredExhibitIds) ? [...ep.requiredExhibitIds] : []),
      requiredAppraisedRelicIds: Object.freeze(
        Array.isArray(ep.requiredAppraisedRelicIds) ? [...ep.requiredAppraisedRelicIds] : []
      ),
      requiredDishTastedIds: Object.freeze(Array.isArray(ep.requiredDishTastedIds) ? [...ep.requiredDishTastedIds] : []),
      minEchoResonanceScore: Math.max(0, Number(ep.minEchoResonanceScore ?? 0)),
    });

    const wm = config.worldEchoMutations || {};
    this.worldEchoMutations = Object.freeze({
      setFlags: Object.freeze({ ...(wm.setFlags || {}) }),
      clearFlags: Object.freeze(Array.isArray(wm.clearFlags) ? [...wm.clearFlags] : []),
      factionStandingDeltas: Object.freeze({ ...(wm.factionStandingDeltas || {}) }),
      settlementProsperityDeltas: Object.freeze({ ...(wm.settlementProsperityDeltas || {}) }),
      unlockLabyrinthShortcuts: Object.freeze(
        Array.isArray(wm.unlockLabyrinthShortcuts) ? [...wm.unlockLabyrinthShortcuts] : []
      ),
      spawnEchoEncounters: Object.freeze(Array.isArray(wm.spawnEchoEncounters) ? [...wm.spawnEchoEncounters] : []),
      yieldsExhibitId: wm.yieldsExhibitId ? String(wm.yieldsExhibitId) : null,
      rumorBroadcastZh: String(wm.rumorBroadcastZh || ''),
      echoResonanceGain: Math.max(0, Number(wm.echoResonanceGain ?? 1)),
    });

    this.clueCrossReferences = Object.freeze(
      (Array.isArray(config.clueCrossReferences) ? config.clueCrossReferences : []).map((cr) =>
        Object.freeze({
          targetNodeId: String(cr.targetNodeId),
          targetMedium: String(cr.targetMedium || 'settlement_npc_dialogue'),
          targetLocationZh: String(cr.targetLocationZh || '远方聚落'),
          connectionSummaryZh: String(cr.connectionSummaryZh || '线索遥相呼应'),
          deductionExhibitId: cr.deductionExhibitId || null,
        })
      )
    );
  }

  canTriggerSagaEcho(worldState = {}) {
    const flags = worldState.worldFlags || {};
    const completedNodes = new Set(worldState.completedSagaNodeIds || []);
    const exhibits = new Set(worldState.discoveredExhibits || []);
    const appraised = new Set(worldState.appraisedRelics || []);
    const dishes = new Set(worldState.tastedDishes || []);
    const resonance = Number(worldState.echoResonanceScore ?? 0);

    const missingReasons = [];
    for (const reqFlag of this.echoPrerequisites.requiredFlags) {
      if (!flags[reqFlag]) missingReasons.push('missing_flag:' + reqFlag);
    }
    for (const badFlag of this.echoPrerequisites.forbiddenFlags) {
      if (flags[badFlag]) missingReasons.push('blocked_by_flag:' + badFlag);
    }
    for (const prevId of this.echoPrerequisites.requiredPriorNodeIds) {
      if (!completedNodes.has(prevId)) missingReasons.push('missing_prior_node:' + prevId);
    }
    if (
      this.echoPrerequisites.anyOfNodeIds.length > 0 &&
      !this.echoPrerequisites.anyOfNodeIds.some((id) => completedNodes.has(id))
    ) {
      missingReasons.push('missing_any_of_nodes');
    }
    for (const exId of this.echoPrerequisites.requiredExhibitIds) {
      if (!exhibits.has(exId)) missingReasons.push('missing_exhibit:' + exId);
    }
    for (const relId of this.echoPrerequisites.requiredAppraisedRelicIds) {
      if (!appraised.has(relId)) missingReasons.push('missing_appraised_relic:' + relId);
    }
    for (const dishId of this.echoPrerequisites.requiredDishTastedIds) {
      if (!dishes.has(dishId)) missingReasons.push('missing_tasted_dish:' + dishId);
    }
    if (resonance < this.echoPrerequisites.minEchoResonanceScore) {
      missingReasons.push('insufficient_echo_resonance');
    }

    return {
      nodeId: this.id,
      sagaArcId: this.sagaArcId,
      eligible: missingReasons.length === 0,
      missingReasons,
      currentResonanceScore: resonance,
    };
  }

  applyWorldEchoRipples(worldState = {}) {
    const nextFlags = { ...(worldState.worldFlags || {}), ...this.worldEchoMutations.setFlags };
    for (const clr of this.worldEchoMutations.clearFlags) {
      delete nextFlags[clr];
    }
    const nextCompleted = Array.from(new Set([...(worldState.completedSagaNodeIds || []), this.id]));
    const nextExhibits = new Set(worldState.discoveredExhibits || []);
    if (this.worldEchoMutations.yieldsExhibitId) {
      nextExhibits.add(this.worldEchoMutations.yieldsExhibitId);
    }
    const nextResonance = Number(worldState.echoResonanceScore ?? 0) + this.worldEchoMutations.echoResonanceGain;

    if (worldState.mutateInPlace === true) {
      worldState.worldFlags = nextFlags;
      worldState.completedSagaNodeIds = nextCompleted;
      worldState.discoveredExhibits = Array.from(nextExhibits);
      worldState.echoResonanceScore = nextResonance;
    }

    return {
      triggeredNodeId: this.id,
      sagaArcId: this.sagaArcId,
      worldFlags: nextFlags,
      completedSagaNodeIds: nextCompleted,
      discoveredExhibits: Array.from(nextExhibits),
      echoResonanceScore: nextResonance,
      factionStandingDeltas: { ...this.worldEchoMutations.factionStandingDeltas },
      settlementProsperityDeltas: { ...this.worldEchoMutations.settlementProsperityDeltas },
      unlockedLabyrinthShortcuts: [...this.worldEchoMutations.unlockLabyrinthShortcuts],
      spawnedEchoEncounters: [...this.worldEchoMutations.spawnEchoEncounters],
      rumorBroadcastZh: this.worldEchoMutations.rumorBroadcastZh,
      linkedCrossReferences: [...this.clueCrossReferences],
    };
  }
}

/**
 * 17. 12-State Volumetric Weather & 3D Particle Curtain Profile Base Class
 *     ('VolumetricWeatherCurtainProfileBase')
 *     Encapsulates 3D particle curtain morphology (slanted rain streaks, sakura petals,
 *     maple leaves, snowflakes, volcanic ash, mana aurora spores, crimson miasma),
 *     wind-vector drift, surface top-normal puddle/snow accumulation, and combat/flight modifiers.
 */
export class VolumetricWeatherCurtainProfileBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    this.weatherStateKey = String(config.weatherStateKey || this.id || 'spring_sakura_breeze');
    this.seasonAffinity = String(config.seasonAffinity || 'spring');

    const pc = config.particleCurtainSpec || {};
    this.particleCurtainSpec = Object.freeze({
      morphology: String(pc.morphology || VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SAKURA_PETALS),
      maxParticleCount: Math.max(0, Math.round(Number(pc.maxParticleCount ?? 1800))),
      curtainRadiusM: Math.max(12, Number(pc.curtainRadiusM ?? 46.0)),
      curtainHeightM: Math.max(8, Number(pc.curtainHeightM ?? 28.0)),
      fallSpeedRangeMps: Object.freeze([
        Number(pc.fallSpeedRangeMps?.[0] ?? 1.4),
        Number(pc.fallSpeedRangeMps?.[1] ?? 2.8),
      ]),
      flutterFrequencyHz: Math.max(0, Number(pc.flutterFrequencyHz ?? 1.65)),
      flutterAmplitudeM: Math.max(0, Number(pc.flutterAmplitudeM ?? 0.55)),
      particleScaleRangeM: Object.freeze([
        Math.max(0.02, Number(pc.particleScaleRangeM?.[0] ?? 0.08)),
        Math.max(0.03, Number(pc.particleScaleRangeM?.[1] ?? 0.16)),
      ]),
      primaryHex: pc.primaryHex ?? 0xdfb8be,
      secondaryHex: pc.secondaryHex ?? 0xece0df,
      emissiveStrength: _clampNum(Number(pc.emissiveStrength ?? 0.08), 0, 2.5),
      opacity: _clampNum(Number(pc.opacity ?? 0.86), 0.05, 1.0),
      stretchAlongVelocityFactor: Math.max(1.0, Number(pc.stretchAlongVelocityFactor ?? 1.0)),
    });

    const wv = config.windVectorSpec || {};
    const rawDx = Number(wv.dirX ?? 0.65);
    const rawDy = Number(wv.dirY ?? -0.15);
    const rawDz = Number(wv.dirZ ?? 0.35);
    const dirLen = Math.max(1e-4, Math.hypot(rawDx, rawDy, rawDz));
    this.windVectorSpec = Object.freeze({
      dirX: Math.round((rawDx / dirLen) * 10000) / 10000,
      dirY: Math.round((rawDy / dirLen) * 10000) / 10000,
      dirZ: Math.round((rawDz / dirLen) * 10000) / 10000,
      baseWindSpeedMps: Math.max(0, Number(wv.baseWindSpeedMps ?? 3.8)),
      gustAmplitudeMps: Math.max(0, Number(wv.gustAmplitudeMps ?? 1.6)),
      gustFrequencyHz: Math.max(0.02, Number(wv.gustFrequencyHz ?? 0.24)),
      slantAngleRad: _clampNum(Number(wv.slantAngleRad ?? 0.28), -1.15, 1.15),
    });

    const sn = config.surfaceNormalOverlaySpec || {};
    this.surfaceNormalOverlaySpec = Object.freeze({
      wetnessRippleFactor: _clampNum(Number(sn.wetnessRippleFactor ?? 0.0), 0, 1),
      puddleCoverage: _clampNum(Number(sn.puddleCoverage ?? 0.0), 0, 1),
      snowAccumulationTopNormalFactor: _clampNum(Number(sn.snowAccumulationTopNormalFactor ?? 0.0), 0, 1),
      ashAccumulationTopNormalFactor: _clampNum(Number(sn.ashAccumulationTopNormalFactor ?? 0.0), 0, 1),
      petalOrLeafLitterFactor: _clampNum(Number(sn.petalOrLeafLitterFactor ?? 0.25), 0, 1),
      topNormalThreshold: _clampNum(Number(sn.topNormalThreshold ?? 0.52), 0.1, 0.98),
      overlayTintHex: sn.overlayTintHex ?? 0xdde5eb,
      wetRoughnessMultiplier: _clampNum(Number(sn.wetRoughnessMultiplier ?? 1.0), 0.25, 1.35),
    });

    const em = config.explorationAndCombatModifiers || {};
    this.explorationAndCombatModifiers = Object.freeze({
      moveSpeedMultiplier: _clampNum(Number(em.moveSpeedMultiplier ?? 1.0), 0.5, 1.35),
      rangedAccuracyMod: Math.round(Number(em.rangedAccuracyMod ?? 0)),
      stealthDetectionMultiplier: _clampNum(Number(em.stealthDetectionMultiplier ?? 1.0), 0.4, 1.5),
      fireSpellMultiplier: _clampNum(Number(em.fireSpellMultiplier ?? 1.0), 0.4, 1.6),
      lightningSpellMultiplier: _clampNum(Number(em.lightningSpellMultiplier ?? 1.0), 0.4, 1.6),
      coldSpellMultiplier: _clampNum(Number(em.coldSpellMultiplier ?? 1.0), 0.4, 1.6),
      flyingMountClimbMod: _clampNum(Number(em.flyingMountClimbMod ?? 1.0), 0.5, 1.4),
      visibilityRadiusM: Math.max(12, Number(em.visibilityRadiusM ?? 140)),
      ambientStatusAuraId: em.ambientStatusAuraId ? String(em.ambientStatusAuraId) : null,
    });
  }

  sampleParticleTrajectoryOffset(particleIndex = 0, elapsedSec = 0) {
    const r0 = deterministicRoll01(this.id, particleIndex * 17 + 3);
    const r1 = deterministicRoll01(this.id, particleIndex * 31 + 11);
    const pc = this.particleCurtainSpec;
    const wv = this.windVectorSpec;

    const fallSpeed = pc.fallSpeedRangeMps[0] + (pc.fallSpeedRangeMps[1] - pc.fallSpeedRangeMps[0]) * r0;
    const gust = Math.sin(elapsedSec * Math.PI * 2 * wv.gustFrequencyHz + r1 * 6.283) * wv.gustAmplitudeMps;
    const windSpd = wv.baseWindSpeedMps + gust;

    const flutterPhase = elapsedSec * Math.PI * 2 * pc.flutterFrequencyHz + r0 * 6.283;
    const flutterX = Math.sin(flutterPhase) * pc.flutterAmplitudeM;
    const flutterZ = Math.cos(flutterPhase * 0.83 + 1.1) * pc.flutterAmplitudeM;

    const isRisingSpore =
      pc.morphology === VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.MANA_AURORA_SPORES ||
      pc.morphology === VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SUBTERRANEAN_GLOW_SPORES;
    const vy = isRisingSpore ? Math.abs(fallSpeed) * 0.45 : -Math.abs(fallSpeed);

    return {
      vx: Math.round((wv.dirX * windSpd + flutterX) * 1000) / 1000,
      vy: Math.round(vy * 1000) / 1000,
      vz: Math.round((wv.dirZ * windSpd + flutterZ) * 1000) / 1000,
      scaleM: Math.round((pc.particleScaleRangeM[0] + (pc.particleScaleRangeM[1] - pc.particleScaleRangeM[0]) * r1) * 1000) / 1000,
      colorHex: r0 < 0.58 ? pc.primaryHex : pc.secondaryHex,
    };
  }

  computeSurfaceTopNormalAccumulation(surfaceNormalY = 1.0, skyExposure = 1.0) {
    const sn = this.surfaceNormalOverlaySpec;
    const exp = _clampNum(Number(skyExposure ?? 1.0), 0, 1);
    const ny = _clampNum(Number(surfaceNormalY ?? 1.0), -1, 1);
    const topMask = ny <= sn.topNormalThreshold
      ? 0
      : _clampNum((ny - sn.topNormalThreshold) / Math.max(0.05, 1.0 - sn.topNormalThreshold), 0, 1);

    const snowWeight = Math.round(topMask * exp * sn.snowAccumulationTopNormalFactor * 1000) / 1000;
    const ashWeight = Math.round(topMask * exp * sn.ashAccumulationTopNormalFactor * 1000) / 1000;
    const wetnessWeight = Math.round(_clampNum((0.35 + Math.max(0, ny) * 0.65) * exp * sn.wetnessRippleFactor, 0, 1) * 1000) / 1000;
    const puddleSplashWeight = Math.round((ny >= 0.92 ? exp * sn.puddleCoverage : 0) * 1000) / 1000;
    const litterWeight = Math.round(topMask * exp * sn.petalOrLeafLitterFactor * 1000) / 1000;

    return {
      snowWeight,
      ashWeight,
      wetnessWeight,
      puddleSplashWeight,
      litterWeight,
      overlayTintHex: sn.overlayTintHex,
      effectiveRoughnessMultiplier: Math.round((1.0 - wetnessWeight * (1.0 - sn.wetRoughnessMultiplier)) * 1000) / 1000,
    };
  }

  getExplorationAndCombatModifierBundle() {
    return this.explorationAndCombatModifiers;
  }
}


/* ============================================================================
 * V19 Era of Grounded Living World, Asymmetric Architecture, Natural Fauna,
 * Tameable Pets, Leased Premises & Interior Furnishing, Seafaring & Sparse Underworld
 * (V19 八大多态核心生成与交互基类架构扩展)
 * ========================================================================== */

export const ARCHITECTURAL_MASSING_TOPOLOGIES = Object.freeze({
  L_WING: 'L_wing',
  T_JUNCTION: 'T_junction',
  JETTIED_UPPER: 'jettied_upper',
  LEAN_TO_SHED: 'lean_to_shed',
  COURTYARD_COMPOUND: 'courtyard_compound',
  TURRET_GABLE: 'turret_gable',
});

export const ARCHITECTURAL_MASSING_TOPOLOGY_LIST = Object.freeze(
  Object.values(ARCHITECTURAL_MASSING_TOPOLOGIES)
);

export const ARCHITECTURAL_CONDITION_GRADES = Object.freeze({
  RAMSHACKLE_SHANTY: 'ramshackle_shanty',
  BATTLE_SCARRED_RUIN: 'battle_scarred_ruin',
  WEATHERED_COMMONER: 'weathered_commoner',
  PROSPEROUS_DRESSED_STONE: 'prosperous_dressed_stone',
});

export const ARCHITECTURAL_CONDITION_GRADE_ORDER = Object.freeze([
  ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY,
  ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN,
  ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER,
  ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE,
]);

export const ARCHITECTURAL_CONDITION_LABELS_ZH = Object.freeze({
  ramshackle_shanty: '漏顶歪柱茅草破屋',
  battle_scarred_ruin: '战损断壁焦梁残屋',
  weathered_commoner: '风霜苔瓦平民常宅',
  prosperous_dressed_stone: '精工切石雕檐大宅',
});

export function normalizeArchitecturalConditionGrade(rawGrade, fallback = ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER) {
  if (typeof rawGrade === 'number' && Number.isFinite(rawGrade)) {
    const idx = _clampNum(Math.round(rawGrade), 0, ARCHITECTURAL_CONDITION_GRADE_ORDER.length - 1);
    return ARCHITECTURAL_CONDITION_GRADE_ORDER[idx];
  }
  const key = String(rawGrade || '').trim();
  if (ARCHITECTURAL_CONDITION_GRADE_ORDER.includes(key)) return key;
  const lower = key.toLowerCase();
  const found = ARCHITECTURAL_CONDITION_GRADE_ORDER.find((g) => g.toLowerCase() === lower);
  return found || fallback;
}

/**
 * 18. V19 Asymmetric Composite Building Massing & 4-Tier Weathering/Decay Base Class
 *     ('ArchitecturalMassingAndDecayBase')
 *     Eliminates single-box matchbox houses via multi-wing / jettied / lean-to / courtyard / turret
 *     sub-volume composition, 4-grade socioeconomic & battle decay surface modifiers, and diegetic anchors.
 */
export class ArchitecturalMassingAndDecayBase extends ArchitecturalBuildingBase {
  constructor(config = {}) {
    super({
      voxelSize: config.voxelSize ?? 0.22,
      stories: config.stories ?? 2,
      hasDormers: config.hasDormers ?? true,
      hasChimney: config.hasChimney ?? true,
      ...config,
    });

    const rawTopo = String(config.massingTopology || ARCHITECTURAL_MASSING_TOPOLOGIES.L_WING);
    this.massingTopology = ARCHITECTURAL_MASSING_TOPOLOGY_LIST.includes(rawTopo)
      ? rawTopo
      : ARCHITECTURAL_MASSING_TOPOLOGIES.L_WING;

    this.defaultConditionGrade = normalizeArchitecturalConditionGrade(
      config.defaultConditionGrade || config.conditionGrade,
      ARCHITECTURAL_CONDITION_GRADES.WEATHERED_COMMONER
    );

    this.primaryWidthM = Math.max(4.5, Number(config.primaryWidthM ?? 8.4));
    this.primaryDepthM = Math.max(4.2, Number(config.primaryDepthM ?? 6.6));
    this.primaryWallHeightM = Math.max(2.8, Number(config.primaryWallHeightM ?? (3.2 * Math.max(1, this.stories))));
    this.wingSpanRatio = _clampNum(Number(config.wingSpanRatio ?? 0.62), 0.38, 0.88);
    this.foundationSkirtDepthM = Math.max(2.2, Number(config.foundationSkirtDepthM ?? 2.4));
    this.doorSide = String(config.doorSide || '+z');

    const halfW = this.primaryWidthM * 0.5;
    const halfD = this.primaryDepthM * 0.5;

    const defaultAnchors = [
      {
        anchorId: this.id + '_counter',
        anchorType: 'counter',
        labelZh: '实体木石柜台',
        localOffset: { x: 0.0, y: 0.0, z: Math.round((halfD * 0.32) * 100) / 100 },
        yawRad: 0.0,
        linkedInteraction: 'shop_or_inn_counter',
      },
      {
        anchorId: this.id + '_smithing_anvil',
        anchorType: 'smithing_anvil',
        labelZh: '锻铁砧台工位',
        localOffset: { x: Math.round((halfW + 1.15) * 100) / 100, y: 0.0, z: Math.round((-halfD * 0.2) * 100) / 100 },
        yawRad: 1.5708,
        linkedInteraction: 'artisan_anvil_station',
      },
      {
        anchorId: this.id + '_lease_signboard',
        anchorType: 'lease_signboard',
        labelZh: '门前招租与字号木牌',
        localOffset: { x: Math.round((-halfW * 0.48) * 100) / 100, y: 0.0, z: Math.round((halfD + 0.65) * 100) / 100 },
        yawRad: 0.0,
        linkedInteraction: 'premises_lease_plaque',
      },
      {
        anchorId: this.id + '_bed_rest',
        anchorType: 'bed_rest',
        labelZh: '室内歇脚床铺',
        localOffset: { x: Math.round((-halfW * 0.35) * 100) / 100, y: this.stories > 1 ? 3.2 : 0.0, z: Math.round((-halfD * 0.35) * 100) / 100 },
        yawRad: 3.1416,
        linkedInteraction: 'rest_recovery_bed',
      },
    ];

    const customAnchors = Array.isArray(config.diegeticAnchors) && config.diegeticAnchors.length > 0
      ? config.diegeticAnchors
      : defaultAnchors;

    this.diegeticAnchors = Object.freeze(
      customAnchors.map((anc, idx) =>
        Object.freeze({
          anchorId: String(anc.anchorId || (this.id + '_anchor_' + (idx + 1))),
          anchorType: String(anc.anchorType || 'counter'),
          labelZh: String(anc.labelZh || '实体交互位'),
          localOffset: Object.freeze({
            x: Number(anc.localOffset?.x ?? 0),
            y: Number(anc.localOffset?.y ?? 0),
            z: Number(anc.localOffset?.z ?? 0),
          }),
          yawRad: Number(anc.yawRad ?? 0),
          linkedInteraction: String(anc.linkedInteraction || anc.anchorType || 'inspect'),
        })
      )
    );
  }

  computeMassingSubVolumes(seed = 0) {
    const r0 = deterministicRoll01(this.id + '::mass0', typeof seed === 'number' ? seed : hashSeedString32(seed));
    const r1 = deterministicRoll01(this.id + '::mass1', (typeof seed === 'number' ? seed : hashSeedString32(seed)) + 97);
    const mirrorX = r0 < 0.5 ? 1 : -1;
    const jitterW = 0.92 + r1 * 0.16;

    const mainW = Math.round(this.primaryWidthM * jitterW * 100) / 100;
    const mainD = Math.round(this.primaryDepthM * 100) / 100;
    const mainH = Math.round(this.primaryWallHeightM * 100) / 100;
    const hw = mainW * 0.5;
    const hd = mainD * 0.5;

    const subVolumes = [];
    const pushVol = (vol) => {
      subVolumes.push(
        Object.freeze({
          volumeId: String(vol.volumeId),
          role: String(vol.role),
          localMinX: Math.round(vol.localMinX * 100) / 100,
          localMaxX: Math.round(vol.localMaxX * 100) / 100,
          localMinZ: Math.round(vol.localMinZ * 100) / 100,
          localMaxZ: Math.round(vol.localMaxZ * 100) / 100,
          baseLocalY: Math.round((vol.baseLocalY ?? 0) * 100) / 100,
          wallTopLocalY: Math.round(vol.wallTopLocalY * 100) / 100,
          roofType: String(vol.roofType || 'pitched_gable'),
          roofPitchRatio: Math.round((vol.roofPitchRatio ?? 0.68) * 100) / 100,
          ridgeAxis: String(vol.ridgeAxis || 'x'),
          overhangM: Math.round((vol.overhangM ?? 0.45) * 100) / 100,
          isJettiedUpper: Boolean(vol.isJettiedUpper ?? false),
          foundationDepthM: this.foundationSkirtDepthM,
        })
      );
    };

    if (this.massingTopology === ARCHITECTURAL_MASSING_TOPOLOGIES.L_WING) {
      pushVol({
        volumeId: 'primary_hall',
        role: 'main_nave',
        localMinX: -hw,
        localMaxX: hw,
        localMinZ: -hd,
        localMaxZ: hd * 0.45,
        baseLocalY: 0,
        wallTopLocalY: mainH,
        roofType: 'pitched_gable',
        roofPitchRatio: 0.72,
        ridgeAxis: 'x',
      });
      const wingW = mainW * 0.46;
      const wingX0 = mirrorX > 0 ? hw - wingW : -hw;
      pushVol({
        volumeId: 'ell_cross_wing',
        role: 'front_gabled_wing',
        localMinX: wingX0,
        localMaxX: wingX0 + wingW,
        localMinZ: hd * 0.25,
        localMaxZ: hd + mainD * this.wingSpanRatio * 0.65,
        baseLocalY: 0,
        wallTopLocalY: mainH * 0.88,
        roofType: 'cross_gable',
        roofPitchRatio: 0.76,
        ridgeAxis: 'z',
      });
      pushVol({
        volumeId: 'porch_canopy',
        role: 'entry_porch_veranda',
        localMinX: mirrorX > 0 ? -hw * 0.65 : -hw * 0.15,
        localMaxX: mirrorX > 0 ? hw * 0.15 : hw * 0.65,
        localMinZ: hd * 0.45,
        localMaxZ: hd * 0.85,
        baseLocalY: 0,
        wallTopLocalY: Math.min(3.1, mainH * 0.52),
        roofType: 'mono_pitch_lean_to',
        roofPitchRatio: 0.42,
        ridgeAxis: 'x',
      });
    } else if (this.massingTopology === ARCHITECTURAL_MASSING_TOPOLOGIES.T_JUNCTION) {
      pushVol({
        volumeId: 'transverse_front_hall',
        role: 'street_front_hall',
        localMinX: -hw,
        localMaxX: hw,
        localMinZ: -hd * 0.35,
        localMaxZ: hd * 0.65,
        baseLocalY: 0,
        wallTopLocalY: mainH * 0.92,
        roofType: 'pitched_gable',
        roofPitchRatio: 0.68,
        ridgeAxis: 'x',
      });
      const stemHalfW = mainW * 0.28;
      pushVol({
        volumeId: 'central_rear_nave',
        role: 'intersecting_stem_wing',
        localMinX: -stemHalfW,
        localMaxX: stemHalfW,
        localMinZ: -hd - mainD * 0.58,
        localMaxZ: hd * 0.35,
        baseLocalY: 0,
        wallTopLocalY: mainH * 1.08,
        roofType: 'high_cross_gable',
        roofPitchRatio: 0.78,
        ridgeAxis: 'z',
      });
    } else if (this.massingTopology === ARCHITECTURAL_MASSING_TOPOLOGIES.JETTIED_UPPER) {
      const groundH = Math.max(2.7, mainH * 0.48);
      pushVol({
        volumeId: 'stone_ground_plinth_shop',
        role: 'recessed_ground_masonry',
        localMinX: -hw * 0.9,
        localMaxX: hw * 0.9,
        localMinZ: -hd * 0.88,
        localMaxZ: hd * 0.85,
        baseLocalY: 0,
        wallTopLocalY: groundH,
        roofType: 'flat_joist_deck',
        roofPitchRatio: 0.0,
        ridgeAxis: 'x',
      });
      pushVol({
        volumeId: 'jettied_timber_upper_story',
        role: 'cantilevered_upper_overhang',
        localMinX: -hw * 1.02,
        localMaxX: hw * 1.02,
        localMinZ: -hd * 0.95,
        localMaxZ: hd * 1.08,
        baseLocalY: groundH,
        wallTopLocalY: Math.max(groundH + 2.8, mainH * 1.05),
        roofType: 'steep_tudor_gable',
        roofPitchRatio: 0.82,
        ridgeAxis: 'z',
        overhangM: 0.62,
        isJettiedUpper: true,
      });
      pushVol({
        volumeId: 'side_stair_bay',
        role: 'external_timber_stair_bay',
        localMinX: mirrorX > 0 ? hw * 0.9 : -hw * 1.28,
        localMaxX: mirrorX > 0 ? hw * 1.28 : -hw * 0.9,
        localMinZ: -hd * 0.45,
        localMaxZ: hd * 0.45,
        baseLocalY: 0,
        wallTopLocalY: groundH + 1.8,
        roofType: 'mono_pitch_lean_to',
        roofPitchRatio: 0.46,
        ridgeAxis: 'z',
      });
    } else if (this.massingTopology === ARCHITECTURAL_MASSING_TOPOLOGIES.LEAN_TO_SHED) {
      pushVol({
        volumeId: 'cottage_core',
        role: 'main_dwelling',
        localMinX: -hw * 0.85,
        localMaxX: hw * 0.72,
        localMinZ: -hd * 0.85,
        localMaxZ: hd * 0.85,
        baseLocalY: 0,
        wallTopLocalY: mainH * 0.86,
        roofType: 'pitched_gable',
        roofPitchRatio: 0.64,
        ridgeAxis: 'x',
      });
      pushVol({
        volumeId: 'attached_lean_to_workshop',
        role: 'mono_pitch_work_shed',
        localMinX: hw * 0.72,
        localMaxX: hw * 1.38,
        localMinZ: -hd * 0.72,
        localMaxZ: hd * 0.68,
        baseLocalY: 0,
        wallTopLocalY: Math.max(2.3, mainH * 0.54),
        roofType: 'mono_pitch_lean_to',
        roofPitchRatio: 0.38,
        ridgeAxis: 'z',
      });
    } else if (this.massingTopology === ARCHITECTURAL_MASSING_TOPOLOGIES.COURTYARD_COMPOUND) {
      pushVol({
        volumeId: 'rear_principal_hall',
        role: 'courtyard_main_hall',
        localMinX: -hw,
        localMaxX: hw,
        localMinZ: -hd,
        localMaxZ: -hd * 0.12,
        baseLocalY: 0,
        wallTopLocalY: mainH,
        roofType: 'pitched_gable',
        roofPitchRatio: 0.72,
        ridgeAxis: 'x',
      });
      pushVol({
        volumeId: 'west_flank_pavilion',
        role: 'courtyard_side_chamber',
        localMinX: -hw,
        localMaxX: -hw * 0.42,
        localMinZ: -hd * 0.12,
        localMaxZ: hd * 0.92,
        baseLocalY: 0,
        wallTopLocalY: mainH * 0.76,
        roofType: 'pitched_gable',
        roofPitchRatio: 0.6,
        ridgeAxis: 'z',
      });
      pushVol({
        volumeId: 'east_flank_pavilion',
        role: 'courtyard_side_chamber',
        localMinX: hw * 0.42,
        localMaxX: hw,
        localMinZ: -hd * 0.12,
        localMaxZ: hd * 0.92,
        baseLocalY: 0,
        wallTopLocalY: mainH * 0.76,
        roofType: 'pitched_gable',
        roofPitchRatio: 0.6,
        ridgeAxis: 'z',
      });
      pushVol({
        volumeId: 'front_gatehouse_wall',
        role: 'courtyard_screen_gate',
        localMinX: -hw * 0.42,
        localMaxX: hw * 0.42,
        localMinZ: hd * 0.68,
        localMaxZ: hd * 0.96,
        baseLocalY: 0,
        wallTopLocalY: Math.min(3.0, mainH * 0.56),
        roofType: 'gate_hipped_hood',
        roofPitchRatio: 0.52,
        ridgeAxis: 'x',
      });
    } else {
      // TURRET_GABLE
      pushVol({
        volumeId: 'gabled_manor_body',
        role: 'main_hall',
        localMinX: -hw * 0.92,
        localMaxX: hw * 0.82,
        localMinZ: -hd * 0.88,
        localMaxZ: hd * 0.88,
        baseLocalY: 0,
        wallTopLocalY: mainH,
        roofType: 'steep_gable',
        roofPitchRatio: 0.78,
        ridgeAxis: 'x',
      });
      const turR = Math.max(1.8, Math.min(mainW, mainD) * 0.26);
      const turCx = mirrorX > 0 ? hw * 0.78 : -hw * 0.78;
      pushVol({
        volumeId: 'corner_octagonal_turret',
        role: 'corner_watch_turret',
        localMinX: turCx - turR,
        localMaxX: turCx + turR,
        localMinZ: hd * 0.55 - turR,
        localMaxZ: hd * 0.55 + turR,
        baseLocalY: 0,
        wallTopLocalY: mainH * 1.36,
        roofType: 'octagonal_spire',
        roofPitchRatio: 1.05,
        ridgeAxis: 'spire',
      });
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    let minH = Infinity;
    let maxH = -Infinity;
    let areaSum = 0;

    for (const sv of subVolumes) {
      if (sv.localMinX < minX) minX = sv.localMinX;
      if (sv.localMaxX > maxX) maxX = sv.localMaxX;
      if (sv.localMinZ < minZ) minZ = sv.localMinZ;
      if (sv.localMaxZ > maxZ) maxZ = sv.localMaxZ;
      if (sv.wallTopLocalY < minH) minH = sv.wallTopLocalY;
      if (sv.wallTopLocalY > maxH) maxH = sv.wallTopLocalY;
      areaSum += Math.max(0, sv.localMaxX - sv.localMinX) * Math.max(0, sv.localMaxZ - sv.localMinZ);
    }

    return {
      archetypeId: this.id,
      topology: this.massingTopology,
      isMatchboxSingleBox: false,
      subVolumeCount: subVolumes.length,
      subVolumes,
      boundingBox: {
        minX: Math.round(minX * 100) / 100,
        maxX: Math.round(maxX * 100) / 100,
        minZ: Math.round(minZ * 100) / 100,
        maxZ: Math.round(maxZ * 100) / 100,
        maxWallHeightM: Math.round(maxH * 100) / 100,
        foundationBottomY: -this.foundationSkirtDepthM,
      },
      footprintAreaM2: Math.round(areaSum * 100) / 100,
      roofHeightVarianceM: Math.round((maxH - minH) * 100) / 100,
    };
  }

  resolveDecaySurfaceModifiers(conditionGrade = this.defaultConditionGrade, ageSeed = 0) {
    const grade = normalizeArchitecturalConditionGrade(conditionGrade, this.defaultConditionGrade);
    const salt = typeof ageSeed === 'number' ? ageSeed : hashSeedString32(String(ageSeed));
    const u0 = deterministicRoll01(this.id + '::decay0::' + grade, salt);
    const u1 = deterministicRoll01(this.id + '::decay1::' + grade, salt + 41);
    const u2 = deterministicRoll01(this.id + '::decay2::' + grade, salt + 83);
    const round3 = (v) => Math.round(v * 1000) / 1000;

    if (grade === ARCHITECTURAL_CONDITION_GRADES.RAMSHACKLE_SHANTY) {
      return {
        conditionGrade: grade,
        conditionLabelZh: ARCHITECTURAL_CONDITION_LABELS_ZH[grade],
        missingRoofTileRate: round3(0.28 + u0 * 0.16),
        plasterPeelRate: round3(0.42 + u1 * 0.22),
        mossAndPatchRepairRate: round3(0.36 + u2 * 0.20),
        structuralTiltDeg: round3(2.2 + u0 * 2.6),
        pillarLeanRad: round3((2.2 + u0 * 2.6) * (Math.PI / 180)),
        tiltAxisYawRad: round3(u1 * Math.PI * 2),
        boardedWindowRate: round3(0.38 + u2 * 0.27),
        charredBeamAndScorchRate: round3(0.04 + u0 * 0.06),
        dressedAshlarPolishRate: 0.0,
        rubbleSkirtDensity: round3(0.18 + u1 * 0.14),
        warmWindowGlowProbability: round3(0.32 + u0 * 0.16),
      };
    }

    if (grade === ARCHITECTURAL_CONDITION_GRADES.BATTLE_SCARRED_RUIN) {
      return {
        conditionGrade: grade,
        conditionLabelZh: ARCHITECTURAL_CONDITION_LABELS_ZH[grade],
        missingRoofTileRate: round3(0.42 + u0 * 0.24),
        plasterPeelRate: round3(0.54 + u1 * 0.24),
        mossAndPatchRepairRate: round3(0.22 + u2 * 0.18),
        structuralTiltDeg: round3(1.8 + u0 * 2.4),
        pillarLeanRad: round3((1.8 + u0 * 2.4) * (Math.PI / 180)),
        tiltAxisYawRad: round3(u1 * Math.PI * 2),
        boardedWindowRate: round3(0.55 + u2 * 0.30),
        charredBeamAndScorchRate: round3(0.48 + u0 * 0.28),
        dressedAshlarPolishRate: 0.05,
        rubbleSkirtDensity: round3(0.52 + u1 * 0.26),
        warmWindowGlowProbability: round3(0.12 + u0 * 0.12),
      };
    }

    if (grade === ARCHITECTURAL_CONDITION_GRADES.PROSPEROUS_DRESSED_STONE) {
      return {
        conditionGrade: grade,
        conditionLabelZh: ARCHITECTURAL_CONDITION_LABELS_ZH[grade],
        missingRoofTileRate: round3(u0 * 0.012),
        plasterPeelRate: round3(u1 * 0.02),
        mossAndPatchRepairRate: round3(0.02 + u2 * 0.04),
        structuralTiltDeg: 0.0,
        pillarLeanRad: 0.0,
        tiltAxisYawRad: 0.0,
        boardedWindowRate: 0.0,
        charredBeamAndScorchRate: 0.0,
        dressedAshlarPolishRate: round3(0.86 + u0 * 0.14),
        rubbleSkirtDensity: 0.0,
        warmWindowGlowProbability: round3(0.92 + u1 * 0.08),
      };
    }

    // WEATHERED_COMMONER
    return {
      conditionGrade: grade,
      conditionLabelZh: ARCHITECTURAL_CONDITION_LABELS_ZH[grade],
      missingRoofTileRate: round3(0.05 + u0 * 0.07),
      plasterPeelRate: round3(0.12 + u1 * 0.12),
      mossAndPatchRepairRate: round3(0.24 + u2 * 0.16),
      structuralTiltDeg: round3(0.35 + u0 * 0.65),
      pillarLeanRad: round3((0.35 + u0 * 0.65) * (Math.PI / 180)),
      tiltAxisYawRad: round3(u1 * Math.PI * 2),
      boardedWindowRate: round3(0.04 + u2 * 0.08),
      charredBeamAndScorchRate: 0.0,
      dressedAshlarPolishRate: round3(0.28 + u0 * 0.14),
      rubbleSkirtDensity: round3(0.03 + u1 * 0.04),
      warmWindowGlowProbability: round3(0.74 + u1 * 0.16),
    };
  }

  getDiegeticInteractionAnchors(worldPlacement = {}) {
    const wx = Number(worldPlacement.x ?? 0);
    const wy = Number(worldPlacement.y ?? 0);
    const wz = Number(worldPlacement.z ?? 0);
    const rotY = Number(worldPlacement.rotationY ?? 0);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);

    return this.diegeticAnchors.map((anc) => ({
      anchorId: anc.anchorId,
      anchorType: anc.anchorType,
      labelZh: anc.labelZh,
      linkedInteraction: anc.linkedInteraction,
      localOffset: { ...anc.localOffset },
      worldPos: {
        x: Math.round((wx + anc.localOffset.x * cosY + anc.localOffset.z * sinY) * 1000) / 1000,
        y: Math.round((wy + anc.localOffset.y) * 1000) / 1000,
        z: Math.round((wz - anc.localOffset.x * sinY + anc.localOffset.z * cosY) * 1000) / 1000,
      },
      worldYawRad: Math.round((rotY + anc.yawRad) * 1000) / 1000,
    }));
  }
}

export const NATURAL_FAUNA_SIZE_TIERS = Object.freeze({
  TINY_CRITTER: 'tiny_critter',
  SMALL_FAUNA: 'small_fauna',
  MEDIUM_HERD_PREDATOR: 'medium_herd_predator',
  LARGE_BEAST: 'large_beast',
  COLOSSAL_MEGAFAUNA: 'colossal_megafauna',
});

export const NATURAL_FAUNA_SIZE_TIER_SPECS = Object.freeze({
  tiny_critter: Object.freeze({
    tier: 'tiny_critter',
    minSizeM: 0.15,
    maxSizeM: 0.35,
    defaultSizeM: 0.24,
    defaultVoxelSizeM: 0.025,
    examplesZh: '麻雀/青蛙/松鼠/螃蟹',
    defaultMaxHp: 3,
    defaultSpeedMps: 3.4,
  }),
  small_fauna: Object.freeze({
    tier: 'small_fauna',
    minSizeM: 0.40,
    maxSizeM: 0.80,
    defaultSizeM: 0.56,
    defaultVoxelSizeM: 0.042,
    examplesZh: '野兔/母鸡/野鸭/刺猬',
    defaultMaxHp: 6,
    defaultSpeedMps: 4.8,
  }),
  medium_herd_predator: Object.freeze({
    tier: 'medium_herd_predator',
    minSizeM: 0.90,
    maxSizeM: 1.60,
    defaultSizeM: 1.25,
    defaultVoxelSizeM: 0.068,
    examplesZh: '绵羊/山羊/梅花鹿/野猪/灰狼',
    defaultMaxHp: 18,
    defaultSpeedMps: 6.5,
  }),
  large_beast: Object.freeze({
    tier: 'large_beast',
    minSizeM: 1.80,
    maxSizeM: 2.80,
    defaultSizeM: 2.25,
    defaultVoxelSizeM: 0.095,
    examplesZh: '棕熊/耕牛/麋鹿',
    defaultMaxHp: 46,
    defaultSpeedMps: 5.8,
  }),
  colossal_megafauna: Object.freeze({
    tier: 'colossal_megafauna',
    minSizeM: 4.00,
    maxSizeM: 14.00,
    defaultSizeM: 8.60,
    defaultVoxelSizeM: 0.18,
    examplesZh: '近海巨鲸/猛犸/巨岩龟',
    defaultMaxHp: 190,
    defaultSpeedMps: 4.6,
  }),
});

const FORBIDDEN_HYPERBOLIC_FAUNA_NAME_TOKENS = Object.freeze([
  '灭世',
  '弑神',
  '魔皇',
  '神帝',
  '混沌至尊',
  '星辰毁灭',
  '天道',
  '无上神兽',
  '炼狱魔尊',
  '虚空主宰',
]);

export function validatePlainNaturalFaunaName(nameZh) {
  const clean = String(nameZh || '').trim();
  if (!clean || clean.length > 14) {
    return {
      valid: false,
      reason: !clean ? 'empty_fauna_name' : 'fauna_name_too_long_for_plain_species',
      matchedForbiddenToken: null,
    };
  }
  for (const bad of FORBIDDEN_HYPERBOLIC_FAUNA_NAME_TOKENS) {
    if (clean.includes(bad)) {
      return {
        valid: false,
        reason: 'contains_hyperbolic_chuni_title',
        matchedForbiddenToken: bad,
      };
    }
  }
  return {
    valid: true,
    reason: 'grounded_natural_species_name',
    matchedForbiddenToken: null,
  };
}

/**
 * 19. V19 5-Size-Tier Plain Natural Fauna & Ecological Boids Behavior Base Class
 *     ('NaturalFaunaSizeTierArchetypeBase')
 *     Covers tiny critters (0.15~0.35m) through colossal marine/land megafauna (4.0~14.0m)
 *     with Boids flocking, predator/escape radii, drinking/perching/whale-spout cycles, and plain naming checks.
 */
export class NaturalFaunaSizeTierArchetypeBase extends ArticulatedCreatureSculptBase {
  constructor(config = {}) {
    const rawTier = String(config.sizeTier || NATURAL_FAUNA_SIZE_TIERS.MEDIUM_HERD_PREDATOR);
    const tierMeta =
      NATURAL_FAUNA_SIZE_TIER_SPECS[rawTier] ||
      NATURAL_FAUNA_SIZE_TIER_SPECS[NATURAL_FAUNA_SIZE_TIERS.MEDIUM_HERD_PREDATOR];

    super({
      rigCategory: config.rigCategory || (tierMeta.tier === 'colossal_megafauna' ? 'colossus' : 'quadruped'),
      voxelSize: config.voxelSize ?? tierMeta.defaultVoxelSizeM,
      combatStats: {
        level: config.combatStats?.level ?? 1,
        maxHp: config.combatStats?.maxHp ?? tierMeta.defaultMaxHp,
        ac: config.combatStats?.ac ?? 11,
        speed: config.combatStats?.speed ?? tierMeta.defaultSpeedMps,
        ...(config.combatStats || {}),
      },
      ...config,
    });

    this.sizeTier = tierMeta.tier;
    this.tierEnvelopeM = Object.freeze([tierMeta.minSizeM, tierMeta.maxSizeM]);
    this.bodySizeM = Math.round(
      _clampNum(Number(config.bodySizeM ?? tierMeta.defaultSizeM), tierMeta.minSizeM, tierMeta.maxSizeM) * 1000
    ) / 1000;

    this.namingValidation = Object.freeze(validatePlainNaturalFaunaName(this.name));
    if (config.enforcePlainNaming !== false && !this.namingValidation.valid) {
      throw new Error(
        '[NaturalFaunaSizeTierArchetypeBase] Invalid non-plain fauna name "' +
          this.name +
          '": ' +
          this.namingValidation.reason
      );
    }

    this.habitatMedium = String(config.habitatMedium || 'terrestrial'); // 'terrestrial' | 'amphibious' | 'arboreal_avian' | 'marine_pelagic'
    this.dietType = String(config.dietType || 'herbivore'); // 'herbivore' | 'omnivore' | 'predator' | 'filter_feeder' | 'insectivore'

    const bd = config.boidsSpec || {};
    this.boidsSpec = Object.freeze({
      minGroupSize: Math.max(1, Math.round(Number(bd.minGroupSize ?? (this.sizeTier === 'large_beast' ? 1 : 3)))),
      maxGroupSize: Math.max(1, Math.round(Number(bd.maxGroupSize ?? (this.sizeTier === 'tiny_critter' ? 12 : 6)))),
      separationRadiusM: Math.max(0.25, Number(bd.separationRadiusM ?? (this.bodySizeM * 1.45))),
      alignmentRadiusM: Math.max(0.6, Number(bd.alignmentRadiusM ?? (this.bodySizeM * 4.2))),
      cohesionRadiusM: Math.max(0.8, Number(bd.cohesionRadiusM ?? (this.bodySizeM * 5.8))),
      separationWeight: Math.max(0.1, Number(bd.separationWeight ?? 1.65)),
      alignmentWeight: Math.max(0.0, Number(bd.alignmentWeight ?? 0.95)),
      cohesionWeight: Math.max(0.0, Number(bd.cohesionWeight ?? 1.05)),
      cruiseSpeedMps: Math.max(0.3, Number(bd.cruiseSpeedMps ?? (tierMeta.defaultSpeedMps * 0.45))),
      fleeBurstSpeedMps: Math.max(0.6, Number(bd.fleeBurstSpeedMps ?? (tierMeta.defaultSpeedMps * 1.25))),
    });

    const ae = config.alertAndEscapeSpec || {};
    const defaultAlertM =
      this.sizeTier === 'colossal_megafauna' ? 10.0 : this.sizeTier === 'tiny_critter' ? 7.5 : 14.0;
    this.alertAndEscapeSpec = Object.freeze({
      alertRadiusM: Math.max(1.5, Number(ae.alertRadiusM ?? defaultAlertM)),
      fleeTriggerRadiusM: Math.max(1.0, Number(ae.fleeTriggerRadiusM ?? (defaultAlertM * 0.62))),
      safeResumeDistanceM: Math.max(3.0, Number(ae.safeResumeDistanceM ?? (defaultAlertM * 1.55))),
      escapeResponse: String(
        ae.escapeResponse ||
          (this.sizeTier === 'colossal_megafauna'
            ? 'calm_submerge_or_ignore'
            : this.dietType === 'predator'
              ? 'territorial_growl_or_stalk'
              : 'scatter_flee')
      ),
      naturalPredatorIds: Object.freeze(Array.isArray(ae.naturalPredatorIds) ? [...ae.naturalPredatorIds] : []),
      naturalPreyIds: Object.freeze(Array.isArray(ae.naturalPreyIds) ? [...ae.naturalPreyIds] : []),
    });

    const ec = config.ecologicalCycleSpec || {};
    const defaultCanSpout =
      this.habitatMedium === 'marine_pelagic' && this.sizeTier === 'colossal_megafauna';
    const canSpout = Boolean(ec.canSurfaceSpoutInSea ?? defaultCanSpout);
    this.ecologicalCycleSpec = Object.freeze({
      waterDrinkingHours: Object.freeze(
        Array.isArray(ec.waterDrinkingHours) ? [...ec.waterDrinkingHours] : [6, 7, 17, 18]
      ),
      predationActiveHours: Object.freeze(
        Array.isArray(ec.predationActiveHours) ? [...ec.predationActiveHours] : [5, 6, 18, 19, 20]
      ),
      canPerchInTrees: Boolean(ec.canPerchInTrees ?? (this.habitatMedium === 'arboreal_avian')),
      perchHeightRangeM: Object.freeze([
        Number(ec.perchHeightRangeM?.[0] ?? 2.2),
        Number(ec.perchHeightRangeM?.[1] ?? 6.5),
      ]),
      canSurfaceSpoutInSea: canSpout,
      seaSpoutPeriodSec: Math.max(6, Number(ec.seaSpoutPeriodSec ?? 22)),
      seaSpoutPlumeHeightM: Math.max(0, Number(ec.seaSpoutPlumeHeightM ?? (canSpout ? 5.5 : 3.8))),
    });
  }

  validatePlainNamingContract() {
    return validatePlainNaturalFaunaName(this.name);
  }

  computeBoidsSteeringVector(selfPos = { x: 0, z: 0 }, selfVel = { vx: 1, vz: 0 }, neighbors = [], threatPos = null) {
    let sepX = 0;
    let sepZ = 0;
    let aliX = 0;
    let aliZ = 0;
    let aliCount = 0;
    let cohX = 0;
    let cohZ = 0;
    let cohCount = 0;

    const bs = this.boidsSpec;
    for (const nb of neighbors) {
      const dx = selfPos.x - Number(nb.x ?? 0);
      const dz = selfPos.z - Number(nb.z ?? 0);
      const dist = Math.hypot(dx, dz);
      if (dist <= 1e-4) continue;

      if (dist < bs.separationRadiusM) {
        const push = (bs.separationRadiusM - dist) / bs.separationRadiusM;
        sepX += (dx / dist) * push;
        sepZ += (dz / dist) * push;
      }
      if (dist < bs.alignmentRadiusM) {
        aliX += Number(nb.vx ?? 0);
        aliZ += Number(nb.vz ?? 0);
        aliCount++;
      }
      if (dist < bs.cohesionRadiusM) {
        cohX += Number(nb.x ?? 0);
        cohZ += Number(nb.z ?? 0);
        cohCount++;
      }
    }

    let vx = Number(selfVel.vx ?? 0) + sepX * bs.separationWeight;
    let vz = Number(selfVel.vz ?? 0) + sepZ * bs.separationWeight;
    if (aliCount > 0) {
      vx += ((aliX / aliCount) - Number(selfVel.vx ?? 0)) * bs.alignmentWeight * 0.35;
      vz += ((aliZ / aliCount) - Number(selfVel.vz ?? 0)) * bs.alignmentWeight * 0.35;
    }
    if (cohCount > 0) {
      const toCenterX = (cohX / cohCount) - selfPos.x;
      const toCenterZ = (cohZ / cohCount) - selfPos.z;
      vx += toCenterX * bs.cohesionWeight * 0.12;
      vz += toCenterZ * bs.cohesionWeight * 0.12;
    }

    let fleeing = false;
    if (threatPos && Number.isFinite(threatPos.x) && Number.isFinite(threatPos.z)) {
      const tx = selfPos.x - threatPos.x;
      const tz = selfPos.z - threatPos.z;
      const tDist = Math.hypot(tx, tz);
      if (tDist <= this.alertAndEscapeSpec.fleeTriggerRadiusM && this.alertAndEscapeSpec.escapeResponse === 'scatter_flee') {
        fleeing = true;
        const inv = 1 / Math.max(0.05, tDist);
        vx = tx * inv * bs.fleeBurstSpeedMps;
        vz = tz * inv * bs.fleeBurstSpeedMps;
      }
    }

    const targetSpd = fleeing ? bs.fleeBurstSpeedMps : bs.cruiseSpeedMps;
    const mag = Math.hypot(vx, vz);
    const scale = mag > 1e-4 ? targetSpd / mag : 0;
    return {
      vx: Math.round(vx * scale * 1000) / 1000,
      vz: Math.round(vz * scale * 1000) / 1000,
      targetSpeedMps: Math.round(targetSpd * 1000) / 1000,
      isFleeing: fleeing,
    };
  }

  evaluateEcologicalBehaviorAt(context = {}) {
    const hour = Math.floor(((Number(context.hourOfDay ?? 12) % 24) + 24) % 24);
    const distToThreatM = Number(context.distToThreatM ?? Infinity);
    const nearWater = Boolean(context.nearWater ?? false);
    const nearTree = Boolean(context.nearTree ?? false);
    const inOcean = Boolean(context.inOcean ?? (this.habitatMedium === 'marine_pelagic'));
    const elapsedSec = Math.max(0, Number(context.elapsedSec ?? 0));
    const ec = this.ecologicalCycleSpec;
    const ae = this.alertAndEscapeSpec;

    if (distToThreatM <= ae.fleeTriggerRadiusM) {
      if (ec.canPerchInTrees && nearTree) {
        return { behaviorState: 'flush_to_tree_perch', targetSpeedMps: this.boidsSpec.fleeBurstSpeedMps, spoutingActive: false };
      }
      return { behaviorState: ae.escapeResponse, targetSpeedMps: this.boidsSpec.fleeBurstSpeedMps, spoutingActive: false };
    }
    if (distToThreatM <= ae.alertRadiusM) {
      return { behaviorState: 'ears_up_alert_watch', targetSpeedMps: 0, spoutingActive: false };
    }
    if (ec.canSurfaceSpoutInSea && inOcean) {
      const phase = elapsedSec % ec.seaSpoutPeriodSec;
      const spouting = phase <= 3.6;
      return {
        behaviorState: spouting ? 'surface_breach_waterspout' : 'pelagic_cruise_glide',
        targetSpeedMps: this.boidsSpec.cruiseSpeedMps,
        spoutingActive: spouting,
        spoutPlumeHeightM: spouting ? ec.seaSpoutPlumeHeightM : 0,
      };
    }
    if (nearWater && ec.waterDrinkingHours.includes(hour)) {
      return { behaviorState: 'waterside_drinking', targetSpeedMps: 0.2, spoutingActive: false };
    }
    if (this.dietType === 'predator' && ec.predationActiveHours.includes(hour)) {
      return { behaviorState: 'predator_stalk_and_hunt', targetSpeedMps: this.boidsSpec.cruiseSpeedMps * 1.35, spoutingActive: false };
    }
    if (ec.canPerchInTrees && nearTree && (hour >= 19 || hour <= 5)) {
      return {
        behaviorState: 'tree_branch_roost_perch',
        targetSpeedMps: 0,
        perchElevationM: ec.perchHeightRangeM[0],
        spoutingActive: false,
      };
    }
    return { behaviorState: 'natural_forage_roam', targetSpeedMps: this.boidsSpec.cruiseSpeedMps, spoutingActive: false };
  }
}

export const PET_LATENT_AFFINITY_DEMEANORS = Object.freeze({
  WARY_SNIFF: 'wary_sniff',
  CURIOUS_TILT: 'curious_tilt',
  LOYAL_TROT: 'loyal_trot',
  BELLY_ROLL_TRUST: 'belly_roll_trust',
});

export const PET_FIELD_SPECIALTIES = Object.freeze({
  TRUFFLE_AND_CHEST_SNIFF: 'truffle_and_chest_sniff',
  RODENT_AND_FISH_CATCH: 'rodent_and_fish_catch',
  NIGHT_CAMP_BARK_WATCH: 'night_camp_bark_watch',
  COMBAT_FEINT_DISTRACT: 'combat_feint_distract',
});

const _PET_DEMEANOR_DESCRIPTORS = Object.freeze({
  wary_sniff: Object.freeze({
    demeanorTag: 'wary_sniff',
    bodyPostureZh: '压低耳朵隔步轻嗅，仍保持随时退避的戒备距离',
    canFollowParty: false,
    canGuardPremises: false,
    specialtyTriggerBonus: 0,
  }),
  curious_tilt: Object.freeze({
    demeanorTag: 'curious_tilt',
    bodyPostureZh: '歪头眨眼打量你的手掌，愿意凑近嗅闻投喂的食物',
    canFollowParty: true,
    canGuardPremises: false,
    specialtyTriggerBonus: 2,
  }),
  loyal_trot: Object.freeze({
    demeanorTag: 'loyal_trot',
    bodyPostureZh: '迈着轻快碎步贴身随行，停步时会主动蹭靠靴边',
    canFollowParty: true,
    canGuardPremises: true,
    specialtyTriggerBonus: 4,
  }),
  belly_roll_trust: Object.freeze({
    demeanorTag: 'belly_roll_trust',
    bodyPostureZh: '毫无防备地翻出柔软肚皮任你抚摸，危急与看家时皆寸步不离',
    canFollowParty: true,
    canGuardPremises: true,
    specialtyTriggerBonus: 7,
  }),
});

/**
 * 20. V19 Tameable Companion & Premises-Guarding 3D Micro-Voxel Pet Base Class
 *     ('TameablePetArchetypeBase')
 *     Strictly hides raw numeric affinity, exposing only diegetic animal demeanor & posture tags,
 *     while modeling favorite baits, follow gaits, wilderness utilities, and shop mascot/guard behavior.
 */
export class TameablePetArchetypeBase extends NaturalFaunaSizeTierArchetypeBase {
  constructor(config = {}) {
    super({
      sizeTier: config.sizeTier || NATURAL_FAUNA_SIZE_TIERS.SMALL_FAUNA,
      ...config,
    });

    this.petSpeciesKey = String(config.petSpeciesKey || this.id);

    const rawBaits = Array.isArray(config.favoriteBaits) && config.favoriteBaits.length > 0
      ? config.favoriteBaits
      : [{ itemId: 'dried_meat_strip', labelZh: '风干肉条', latentBondShift: 18 }];
    this.favoriteBaits = Object.freeze(
      rawBaits.map((b) =>
        Object.freeze({
          itemId: String(b.itemId),
          labelZh: String(b.labelZh || b.itemId),
          latentBondShift: _clampNum(Number(b.latentBondShift ?? 16), 4, 40),
        })
      )
    );
    this.dislikedBaitIds = Object.freeze(Array.isArray(config.dislikedBaitIds) ? [...config.dislikedBaitIds] : []);

    // Internal latent thresholds (never surfaced as numbers in UI views!)
    const th = config.latentThresholds || {};
    this._latentBondThresholds = Object.freeze({
      curiousTiltAt: _clampNum(Number(th.curiousTiltAt ?? 25), 10, 50),
      loyalTrotAt: _clampNum(Number(th.loyalTrotAt ?? 55), 35, 80),
      bellyRollTrustAt: _clampNum(Number(th.bellyRollTrustAt ?? 82), 65, 98),
    });

    const fg = config.followGaitSpec || {};
    this.followGaitSpec = Object.freeze({
      gaitStyle: String(fg.gaitStyle || 'bounding_trot'), // 'bounding_trot' | 'padded_feline_prowl' | 'perch_glide_hop' | 'waddle_scurry'
      idealFollowDistM: Math.max(0.8, Number(fg.idealFollowDistM ?? 1.85)),
      catchUpSprintDistM: Math.max(2.5, Number(fg.catchUpSprintDistM ?? 5.4)),
      strideFreqHz: Math.max(1.2, Number(fg.strideFreqHz ?? 3.6)),
      bobAmplitudeM: Math.max(0.01, Number(fg.bobAmplitudeM ?? 0.055)),
      canBoardSeafaringVessel: fg.canBoardSeafaringVessel !== false,
    });

    const fs = config.fieldSpecialtySpec || {};
    const rawSpecType = String(fs.specialtyType || PET_FIELD_SPECIALTIES.TRUFFLE_AND_CHEST_SNIFF);
    this.fieldSpecialtySpec = Object.freeze({
      specialtyType: Object.values(PET_FIELD_SPECIALTIES).includes(rawSpecType)
        ? rawSpecType
        : PET_FIELD_SPECIALTIES.TRUFFLE_AND_CHEST_SNIFF,
      detectionRadiusM: Math.max(3.0, Number(fs.detectionRadiusM ?? 14.0)),
      cooldownSec: Math.max(8, Number(fs.cooldownSec ?? 35)),
      baseSkillCheckBonus: Math.max(1, Number(fs.baseSkillCheckBonus ?? 3)),
      cueActionZh: String(fs.cueActionZh || '鼻尖贴地急促轻嗅，朝隐秘角落刨土示意'),
    });

    const hb = config.homePremisesBehaviorSpec || {};
    this.homePremisesBehaviorSpec = Object.freeze({
      customerFootfallBonusPct: _clampNum(Number(hb.customerFootfallBonusPct ?? 0.12), 0.0, 0.35),
      pestAndRodentSuppressionPct: _clampNum(Number(hb.pestAndRodentSuppressionPct ?? 0.65), 0.0, 1.0),
      nightBurglaryDeterrenceBonus: _clampNum(Number(hb.nightBurglaryDeterrenceBonus ?? 0.25), 0.0, 0.85),
      preferredRestSlotType: String(hb.preferredRestSlotType || 'pet_bed'),
      idleShopBehaviorZh: String(hb.idleShopBehaviorZh || '蜷卧在门廊暖阳处摇尾迎客，引得过路行人驻足'),
    });
  }

  resolveVisibleDemeanor(internalLatentBond = 0) {
    const clamped = _clampNum(Number(internalLatentBond ?? 0), 0, 100);
    const t = this._latentBondThresholds;
    let key = PET_LATENT_AFFINITY_DEMEANORS.WARY_SNIFF;
    if (clamped >= t.bellyRollTrustAt) {
      key = PET_LATENT_AFFINITY_DEMEANORS.BELLY_ROLL_TRUST;
    } else if (clamped >= t.loyalTrotAt) {
      key = PET_LATENT_AFFINITY_DEMEANORS.LOYAL_TROT;
    } else if (clamped >= t.curiousTiltAt) {
      key = PET_LATENT_AFFINITY_DEMEANORS.CURIOUS_TILT;
    }
    const meta = _PET_DEMEANOR_DESCRIPTORS[key];
    return {
      petId: this.id,
      petNameZh: this.name,
      demeanorTag: meta.demeanorTag,
      bodyPostureZh: meta.bodyPostureZh,
      canFollowParty: meta.canFollowParty,
      canGuardPremises: meta.canGuardPremises,
      exposesRawAffinityNumber: false,
    };
  }

  evaluateFeedingInteraction(baitItemId, currentInternalBond = 10) {
    const idStr = String(baitItemId || '');
    const fav = this.favoriteBaits.find((b) => b.itemId === idStr) || null;
    const isDisliked = this.dislikedBaitIds.includes(idStr);

    let delta = 5;
    let reactionAnim = 'gentle_sniff_nibble';
    let reactionNarrativeZh = this.name + '小心嗅了嗅食物，慢慢叼走吃下。';
    if (fav) {
      delta = fav.latentBondShift;
      reactionAnim = 'happy_ear_perk_feast';
      reactionNarrativeZh = this.name + '嗅到最爱的' + fav.labelZh + '，欢快凑近狼吞虎咽，眼神柔和下来。';
    } else if (isDisliked) {
      delta = -8;
      reactionAnim = 'sneeze_step_back';
      reactionNarrativeZh = this.name + '嫌弃地打了个喷嚏，退开两步不肯碰它。';
    }

    const nextInternalBond = _clampNum(Number(currentInternalBond ?? 10) + delta, 0, 100);
    const visibleView = this.resolveVisibleDemeanor(nextInternalBond);

    return {
      acceptedBait: !isDisliked,
      isFavoriteBait: Boolean(fav),
      reactionAnim,
      reactionNarrativeZh,
      demeanorTag: visibleView.demeanorTag,
      bodyPostureZh: visibleView.bodyPostureZh,
      canFollowParty: visibleView.canFollowParty,
      canGuardPremises: visibleView.canGuardPremises,
      exposesRawAffinityNumber: false,
      applyInternalStateUpdate: (targetPetStateObj) => {
        if (targetPetStateObj && typeof targetPetStateObj === 'object') {
          Object.defineProperty(targetPetStateObj, '_hiddenBondLatent', {
            value: nextInternalBond,
            writable: true,
            enumerable: false,
            configurable: true,
          });
          targetPetStateObj.demeanorTag = visibleView.demeanorTag;
        }
        return visibleView.demeanorTag;
      },
    };
  }

  evaluateFieldUtilityCheck(context = {}) {
    const demeanorTag = String(
      context.demeanorTag || this.resolveVisibleDemeanor(context.internalLatentBond ?? 60).demeanorTag
    );
    const meta = _PET_DEMEANOR_DESCRIPTORS[demeanorTag] || _PET_DEMEANOR_DESCRIPTORS.wary_sniff;
    if (!meta.canFollowParty) {
      return {
        triggered: false,
        specialtyType: this.fieldSpecialtySpec.specialtyType,
        reason: 'pet_not_yet_trusting_enough_to_assist',
      };
    }
    const targetDistM = Number(context.targetDistM ?? 6.0);
    const inRange = targetDistM <= this.fieldSpecialtySpec.detectionRadiusM;
    return {
      triggered: inRange,
      specialtyType: this.fieldSpecialtySpec.specialtyType,
      effectiveBonus: inRange ? this.fieldSpecialtySpec.baseSkillCheckBonus + meta.specialtyTriggerBonus : 0,
      detectionRadiusM: this.fieldSpecialtySpec.detectionRadiusM,
      cueActionZh: this.fieldSpecialtySpec.cueActionZh,
    };
  }

  evaluatePremisesHousekeepingEffect(premisesContext = {}) {
    const demeanorTag = String(
      premisesContext.demeanorTag || this.resolveVisibleDemeanor(premisesContext.internalLatentBond ?? 70).demeanorTag
    );
    const meta = _PET_DEMEANOR_DESCRIPTORS[demeanorTag] || _PET_DEMEANOR_DESCRIPTORS.wary_sniff;
    const hasPetBed = Boolean(premisesContext.hasPetBed ?? false);
    if (!meta.canGuardPremises) {
      return {
        activeOnPremises: false,
        customerFootfallMultiplier: 1.0,
        spoilageReductionPct: 0,
        nightSecurityBonus: 0,
        statusZh: '尚不熟悉屋舍，未进入看家迎客状态',
      };
    }
    const comfortMult = hasPetBed ? 1.25 : 1.0;
    const trustMult = demeanorTag === PET_LATENT_AFFINITY_DEMEANORS.BELLY_ROLL_TRUST ? 1.2 : 1.0;
    const footfallBoost = this.homePremisesBehaviorSpec.customerFootfallBonusPct * comfortMult * trustMult;
    return {
      activeOnPremises: true,
      customerFootfallMultiplier: Math.round((1.0 + footfallBoost) * 1000) / 1000,
      spoilageReductionPct: Math.round(this.homePremisesBehaviorSpec.pestAndRodentSuppressionPct * 100) / 100,
      nightSecurityBonus: Math.round(this.homePremisesBehaviorSpec.nightBurglaryDeterrenceBonus * comfortMult * 100) / 100,
      statusZh: this.homePremisesBehaviorSpec.idleShopBehaviorZh,
    };
  }
}

export const LEASABLE_PREMISES_CATEGORIES = Object.freeze({
  STREET_GENERAL_SHOP: 'street_general_shop',
  RIVERSIDE_TAVERN: 'riverside_tavern',
  SMITHY_WORKSHOP: 'smithy_workshop',
  APOTHECARY_LAB: 'apothecary_lab',
  COURTYARD_COTTAGE: 'courtyard_cottage',
  HARBOR_FISH_WAREHOUSE: 'harbor_fish_warehouse',
  ROADSIDE_COACHING_INN: 'roadside_coaching_inn',
  SUBTERRANEAN_RIVER_POST: 'subterranean_river_post',
});

export const LEASABLE_PREMISES_CATEGORY_LIST = Object.freeze(
  Object.values(LEASABLE_PREMISES_CATEGORIES)
);

export const LEASABLE_PREMISES_MIN_WEEKLY_RENT_GP = 18;
export const LEASABLE_PREMISES_MAX_WEEKLY_RENT_GP = 160;

/**
 * 21. V19 Leasable Commercial & Residential Diegetic Premises Base Class
 *     ('LeasablePremisesArchetypeBase')
 *     Defines non-inflated rent/deposit contracts (18~160 GP/week), interior placement grids,
 *     physical front lease/shop-name wooden signboard coordinates, workstation slots, and footfall simulation.
 */
export class LeasablePremisesArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    const rawCat = String(config.premisesCategory || LEASABLE_PREMISES_CATEGORIES.STREET_GENERAL_SHOP);
    this.premisesCategory = LEASABLE_PREMISES_CATEGORY_LIST.includes(rawCat)
      ? rawCat
      : LEASABLE_PREMISES_CATEGORIES.STREET_GENERAL_SHOP;

    this.isCommercialAllowed =
      config.isCommercialAllowed !== undefined
        ? Boolean(config.isCommercialAllowed)
        : this.premisesCategory !== LEASABLE_PREMISES_CATEGORIES.COURTYARD_COTTAGE;
    this.isResidentialAllowed = config.isResidentialAllowed !== false;

    const rawRent = Number(config.weeklyRentGp ?? 45);
    if (config.strictRentBounds === true && (rawRent < LEASABLE_PREMISES_MIN_WEEKLY_RENT_GP || rawRent > LEASABLE_PREMISES_MAX_WEEKLY_RENT_GP)) {
      throw new Error('[LeasablePremisesArchetypeBase] weeklyRentGp out of 18~160 GP/week bounds: ' + rawRent);
    }
    const weeklyRentGp = Math.round(
      _clampNum(rawRent, LEASABLE_PREMISES_MIN_WEEKLY_RENT_GP, LEASABLE_PREMISES_MAX_WEEKLY_RENT_GP)
    );
    const depositGp = Math.round(
      _clampNum(Number(config.securityDepositGp ?? (weeklyRentGp * 2)), weeklyRentGp, weeklyRentGp * 3)
    );

    this.leaseEconomySpec = Object.freeze({
      weeklyRentGp,
      securityDepositGp: depositGp,
      minLeaseWeeks: Math.max(1, Math.round(Number(config.minLeaseWeeks ?? 1))),
      weeklyUpkeepGp: Math.max(2, Math.round(Number(config.weeklyUpkeepGp ?? Math.max(3, weeklyRentGp * 0.12)))),
      landlordNpcId: String(config.landlordNpcId || 'npc_town_bailiff'),
    });

    const ig = config.interiorGridSpec || {};
    this.interiorGridSpec = Object.freeze({
      gridW: Math.max(6, Math.round(Number(ig.gridW ?? 12))),
      gridD: Math.max(6, Math.round(Number(ig.gridD ?? 10))),
      ceilingH: Math.round(Math.max(2.6, Number(ig.ceilingH ?? 3.4)) * 100) / 100,
      cellSizeM: Math.round(Math.max(0.5, Number(ig.cellSizeM ?? 0.75)) * 100) / 100,
      entranceCell: Object.freeze({
        x: Math.round(Number(ig.entranceCell?.x ?? Math.floor(Number(ig.gridW ?? 12) * 0.5))),
        z: Math.round(Number(ig.entranceCell?.z ?? (Math.max(6, Math.round(Number(ig.gridD ?? 10))) - 1))),
      }),
    });

    const halfWidthM = (this.interiorGridSpec.gridW * this.interiorGridSpec.cellSizeM) * 0.5;
    const halfDepthM = (this.interiorGridSpec.gridD * this.interiorGridSpec.cellSizeM) * 0.5;
    const sb = config.signboardAnchorSpec || {};
    this.signboardAnchorSpec = Object.freeze({
      localOffset: Object.freeze({
        x: Math.round(Number(sb.localOffset?.x ?? (-halfWidthM + 0.65)) * 1000) / 1000,
        y: Math.round(Number(sb.localOffset?.y ?? 1.45) * 1000) / 1000,
        z: Math.round(Number(sb.localOffset?.z ?? (halfDepthM + 0.42)) * 1000) / 1000,
      }),
      yawRad: Number(sb.yawRad ?? 0),
      vacantPlaqueTextZh: String(sb.vacantPlaqueTextZh || '吉屋招租 - 押金与周租面议'),
      defaultShopPlaqueZh: String(sb.defaultShopPlaqueZh || (this.name + '字号木牌')),
    });

    const ws = config.workstationAndTrafficSpec || {};
    this.workstationAndTrafficSpec = Object.freeze({
      maxWorkstationSlots: Math.max(1, Math.round(Number(ws.maxWorkstationSlots ?? (this.isCommercialAllowed ? 4 : 1)))),
      maxStaffHeadcount: Math.max(1, Math.round(Number(ws.maxStaffHeadcount ?? (this.isCommercialAllowed ? 3 : 1)))),
      baseDailyCustomerFootfall: Math.max(0, Math.round(Number(ws.baseDailyCustomerFootfall ?? (this.isCommercialAllowed ? 14 : 0)))),
      maxConcurrentPatrons: Math.max(2, Math.round(Number(ws.maxConcurrentPatrons ?? 8))),
      avgSpendPerCustomerGp: _clampNum(Number(ws.avgSpendPerCustomerGp ?? 1.6), 0.4, 6.5),
    });
  }

  resolveSignboardWorldState(worldPlacement = {}, leaseState = {}) {
    const wx = Number(worldPlacement.x ?? 0);
    const wy = Number(worldPlacement.y ?? 0);
    const wz = Number(worldPlacement.z ?? 0);
    const rotY = Number(worldPlacement.rotationY ?? 0);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const off = this.signboardAnchorSpec.localOffset;

    const isLeased = Boolean(leaseState.isLeased ?? false);
    const customTitle = String(leaseState.customShopNameZh || '').trim();
    const displayPlaqueZh = isLeased
      ? (customTitle || this.signboardAnchorSpec.defaultShopPlaqueZh)
      : this.signboardAnchorSpec.vacantPlaqueTextZh;

    return {
      premisesId: this.id,
      premisesCategory: this.premisesCategory,
      isLeased,
      displayPlaqueZh,
      weeklyRentGp: this.leaseEconomySpec.weeklyRentGp,
      securityDepositGp: this.leaseEconomySpec.securityDepositGp,
      worldPos: {
        x: Math.round((wx + off.x * cosY + off.z * sinY) * 1000) / 1000,
        y: Math.round((wy + off.y) * 1000) / 1000,
        z: Math.round((wz - off.x * sinY + off.z * cosY) * 1000) / 1000,
      },
      worldYawRad: Math.round((rotY + this.signboardAnchorSpec.yawRad) * 1000) / 1000,
    };
  }

  evaluateLeaseTerms(context = {}) {
    const weeks = Math.max(this.leaseEconomySpec.minLeaseWeeks, Math.round(Number(context.weeks ?? 1)));
    const landlordHiddenBond = _clampNum(Number(context.landlordHiddenAffinity ?? 20), 0, 100);
    const goodNeighborDiscount = landlordHiddenBond >= 75 ? 0.18 : landlordHiddenBond >= 55 ? 0.10 : 0.0;
    const depositWaiverRatio = landlordHiddenBond >= 80 ? 1.0 : landlordHiddenBond >= 60 ? 0.5 : 0.0;

    const effectiveWeeklyRentGp = Math.max(
      LEASABLE_PREMISES_MIN_WEEKLY_RENT_GP,
      Math.round(this.leaseEconomySpec.weeklyRentGp * (1.0 - goodNeighborDiscount))
    );
    const effectiveDepositGp = Math.round(this.leaseEconomySpec.securityDepositGp * (1.0 - depositWaiverRatio));

    return {
      premisesId: this.id,
      weeks,
      effectiveWeeklyRentGp,
      effectiveDepositGp,
      upfrontTotalGp: effectiveWeeklyRentGp * weeks + effectiveDepositGp,
      depositWaived: effectiveDepositGp === 0,
      exposesRawAffinityNumber: false,
    };
  }

  computeOperatingCapacityAndFootfall(placedFurnishings = [], activeStaff = [], environmentContext = {}) {
    let counterCount = 0;
    let workstationFurnishingCount = 0;
    let displaySlots = 0;
    let patronSeats = 0;
    let comfortScore = 10;
    let lightingCount = 0;
    let hasPetBed = false;

    for (const item of placedFurnishings) {
      const slot = String(item.functionalSlotType || item.slotType || '');
      const contrib = typeof item.getPremisesContribution === 'function'
        ? item.getPremisesContribution()
        : (item.contributionSpec || {});
      comfortScore += Number(contrib.comfortScoreDelta ?? 2);
      displaySlots += Number(contrib.displaySlotCapacity ?? 0);
      patronSeats += Number(contrib.customerSeatCapacity ?? 0);
      if (slot === 'counter') counterCount++;
      if (slot === 'counter' || slot === 'workbench_anvil' || slot === 'cooking_hearth') {
        workstationFurnishingCount++;
      }
      if (slot === 'lighting') lightingCount++;
      if (slot === 'pet_bed') hasPetBed = true;
    }

    const activeWorkstations = Math.min(
      this.workstationAndTrafficSpec.maxWorkstationSlots,
      workstationFurnishingCount
    );
    const activeStaffCount = Math.min(this.workstationAndTrafficSpec.maxStaffHeadcount, activeStaff.length);
    const mannedStations = Math.min(activeWorkstations, activeStaffCount + (environmentContext.playerOnDuty ? 1 : 0));

    const petMult = Number(environmentContext.petFootfallMultiplier ?? (hasPetBed ? 1.08 : 1.0));
    const weatherMult = _clampNum(Number(environmentContext.weatherFootfallMultiplier ?? 1.0), 0.45, 1.35);
    const canOperateShop = this.isCommercialAllowed && counterCount >= 1 && mannedStations >= 1;

    const rawFootfall = canOperateShop
      ? this.workstationAndTrafficSpec.baseDailyCustomerFootfall *
        (0.75 + mannedStations * 0.28 + Math.min(18, displaySlots) * 0.03 + Math.min(25, comfortScore) * 0.015) *
        (lightingCount > 0 ? 1.1 : 0.85) *
        petMult *
        weatherMult
      : 0;

    const dailyCustomerFootfall = Math.round(rawFootfall);
    const maxConcurrentCapacity = Math.max(
      this.workstationAndTrafficSpec.maxConcurrentPatrons,
      patronSeats + Math.floor(displaySlots * 0.5)
    );
    const estimatedGrossDailyGp = Math.round(
      dailyCustomerFootfall * this.workstationAndTrafficSpec.avgSpendPerCustomerGp * 10
    ) / 10;

    return {
      premisesId: this.id,
      canOperateCommercial: canOperateShop,
      interiorGrid: this.interiorGridSpec,
      activeWorkstations,
      maxWorkstationSlots: this.workstationAndTrafficSpec.maxWorkstationSlots,
      mannedStations,
      displaySlotCapacity: displaySlots,
      patronSeatCapacity: patronSeats,
      maxConcurrentCapacity,
      comfortScore,
      dailyCustomerFootfall,
      estimatedGrossDailyGp,
    };
  }
}

export const INTERIOR_FURNISHING_SLOT_TYPES = Object.freeze({
  COUNTER: 'counter',
  DISPLAY_SHELF: 'display_shelf',
  WORKBENCH_ANVIL: 'workbench_anvil',
  COOKING_HEARTH: 'cooking_hearth',
  BED_REST: 'bed_rest',
  STORAGE_CHEST: 'storage_chest',
  DINING_TABLE: 'dining_table',
  LIGHTING: 'lighting',
  PET_BED: 'pet_bed',
  DECOR: 'decor',
});

export const INTERIOR_FURNISHING_SLOT_TYPE_LIST = Object.freeze(
  Object.values(INTERIOR_FURNISHING_SLOT_TYPES)
);

/**
 * 22. V19 Free-Placeable Interior Micro-Voxel Furnishing & Fixture Base Class
 *     ('PlaceableInteriorFurnishingBase')
 *     Models grid footprint (footprintW, footprintD), 90-degree orthogonal rotation bounding boxes,
 *     10 functional slot types, comfort/display/seat contributions, and 3D micro-voxel mesh builder hooks.
 */
export class PlaceableInteriorFurnishingBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    const rawSlot = String(config.functionalSlotType || INTERIOR_FURNISHING_SLOT_TYPES.DECOR);
    if (!INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(rawSlot)) {
      throw new Error('[PlaceableInteriorFurnishingBase] Unsupported functionalSlotType: ' + rawSlot);
    }
    this.functionalSlotType = rawSlot;

    this.footprintW = Math.max(1, Math.round(Number(config.footprintW ?? 2)));
    this.footprintD = Math.max(1, Math.round(Number(config.footprintD ?? 1)));
    this.heightM = Math.round(Math.max(0.25, Number(config.heightM ?? 1.05)) * 100) / 100;
    this.voxelSize = Number(config.voxelSize ?? 0.08);
    this.purchaseCostGp = Math.max(1, Math.round(Number(config.purchaseCostGp ?? 14)));
    this.requiresFrontAccessClearance = config.requiresFrontAccessClearance !== false;

    const cs = config.contributionSpec || {};
    this.contributionSpec = Object.freeze({
      comfortScoreDelta: Math.round(Number(cs.comfortScoreDelta ?? (this.functionalSlotType === 'bed_rest' ? 6 : 3))),
      displaySlotCapacity: Math.max(
        0,
        Math.round(Number(cs.displaySlotCapacity ?? (this.functionalSlotType === 'display_shelf' ? 6 : this.functionalSlotType === 'counter' ? 2 : 0)))
      ),
      storageSlotCapacity: Math.max(
        0,
        Math.round(Number(cs.storageSlotCapacity ?? (this.functionalSlotType === 'storage_chest' ? 12 : 0)))
      ),
      customerSeatCapacity: Math.max(
        0,
        Math.round(Number(cs.customerSeatCapacity ?? (this.functionalSlotType === 'dining_table' ? 4 : 0)))
      ),
      lightRadiusM: Math.max(0, Number(cs.lightRadiusM ?? (this.functionalSlotType === 'lighting' || this.functionalSlotType === 'cooking_hearth' ? 5.5 : 0))),
    });

    this.voxelPalette = Object.freeze({
      primaryHex: config.voxelPalette?.primaryHex ?? 0x6e492d,
      secondaryHex: config.voxelPalette?.secondaryHex ?? 0x4b311d,
      accentHex: config.voxelPalette?.accentHex ?? 0xc49a45,
      emissiveHex: config.voxelPalette?.emissiveHex ?? 0xf0a848,
    });

    this.buildVoxelMeshFn = typeof config.buildVoxelMeshFn === 'function' ? config.buildVoxelMeshFn : null;
  }

  static normalizeQuarterTurns(rotationInput = 0) {
    const n = Number(rotationInput ?? 0);
    if (!Number.isFinite(n)) return 0;
    if (Math.abs(n) >= 45) {
      return (((Math.round(n / 90) % 4) + 4) % 4);
    }
    return (((Math.round(n) % 4) + 4) % 4);
  }

  getRotatedFootprintBox(gridX = 0, gridZ = 0, rotationQuarterTurns = 0) {
    const q = PlaceableInteriorFurnishingBase.normalizeQuarterTurns(rotationQuarterTurns);
    const swapped = (q & 1) === 1;
    const spanW = swapped ? this.footprintD : this.footprintW;
    const spanD = swapped ? this.footprintW : this.footprintD;
    const gx = Math.round(Number(gridX ?? 0));
    const gz = Math.round(Number(gridZ ?? 0));

    const minCellX = gx;
    const maxCellX = gx + spanW - 1;
    const minCellZ = gz;
    const maxCellZ = gz + spanD - 1;

    // Front access cell rotates clockwise with quarter-turns (0:+Z, 1:+X, 2:-Z, 3:-X)
    let frontAccessCell = { x: gx + Math.floor(spanW * 0.5), z: maxCellZ + 1 };
    if (q === 1) frontAccessCell = { x: maxCellX + 1, z: gz + Math.floor(spanD * 0.5) };
    else if (q === 2) frontAccessCell = { x: gx + Math.floor(spanW * 0.5), z: minCellZ - 1 };
    else if (q === 3) frontAccessCell = { x: minCellX - 1, z: gz + Math.floor(spanD * 0.5) };

    const occupiedCells = [];
    for (let cz = minCellZ; cz <= maxCellZ; cz++) {
      for (let cx = minCellX; cx <= maxCellX; cx++) {
        occupiedCells.push({ x: cx, z: cz, key: cx + ',' + cz });
      }
    }

    return {
      furnishingId: this.id,
      functionalSlotType: this.functionalSlotType,
      quarterTurns: q,
      rotationDeg: q * 90,
      rotationRad: Math.round(q * (Math.PI * 0.5) * 10000) / 10000,
      gridX: gx,
      gridZ: gz,
      spanW,
      spanD,
      minCellX,
      maxCellX,
      minCellZ,
      maxCellZ,
      frontAccessCell,
      occupiedCells,
    };
  }

  canPlaceInPremisesGrid(interiorGridSpec, gridX = 0, gridZ = 0, rotationQuarterTurns = 0, occupiedCellKeys = new Set()) {
    const gridW = Math.max(1, Number(interiorGridSpec?.gridW ?? 10));
    const gridD = Math.max(1, Number(interiorGridSpec?.gridD ?? 10));
    const ceilingH = Number(interiorGridSpec?.ceilingH ?? 3.2);
    const box = this.getRotatedFootprintBox(gridX, gridZ, rotationQuarterTurns);

    if (this.heightM > ceilingH - 0.1) {
      return { allowed: false, reason: 'exceeds_ceiling_height', box };
    }
    if (box.minCellX < 0 || box.maxCellX >= gridW || box.minCellZ < 0 || box.maxCellZ >= gridD) {
      return { allowed: false, reason: 'out_of_interior_grid_bounds', box };
    }

    const occSet = occupiedCellKeys instanceof Set ? occupiedCellKeys : new Set(occupiedCellKeys || []);
    const entranceKey = interiorGridSpec?.entranceCell
      ? interiorGridSpec.entranceCell.x + ',' + interiorGridSpec.entranceCell.z
      : null;

    for (const c of box.occupiedCells) {
      if (entranceKey && c.key === entranceKey) {
        return { allowed: false, reason: 'blocks_premises_doorway', box };
      }
      if (occSet.has(c.key)) {
        return { allowed: false, reason: 'overlaps_existing_furnishing', conflictCell: c.key, box };
      }
    }

    if (this.requiresFrontAccessClearance && this.functionalSlotType !== INTERIOR_FURNISHING_SLOT_TYPES.DECOR) {
      const fx = box.frontAccessCell.x;
      const fz = box.frontAccessCell.z;
      if (fx < 0 || fx >= gridW || fz < 0 || fz >= gridD) {
        return { allowed: false, reason: 'front_interaction_side_blocked_by_wall', box };
      }
    }

    return { allowed: true, reason: 'valid_placement', box };
  }

  getPremisesContribution() {
    return this.contributionSpec;
  }

  buildFurnishingMicroVoxelMesh(materials = null, variantSeed = 0, cellSizeM = 0.75) {
    if (this.buildVoxelMeshFn) {
      return this.buildVoxelMeshFn(materials, this.voxelSize, variantSeed, this);
    }
    return {
      furnishingId: this.id,
      functionalSlotType: this.functionalSlotType,
      voxelSizeM: this.voxelSize,
      dimensionsM: {
        widthM: Math.round(this.footprintW * cellSizeM * 100) / 100,
        depthM: Math.round(this.footprintD * cellSizeM * 100) / 100,
        heightM: this.heightM,
      },
      palette: this.voxelPalette,
      variantSeed,
      isMicroVoxelConstruct: true,
    };
  }
}

export const HIRED_NPC_STAFF_ROLES = Object.freeze({
  SHOPKEEPER: 'shopkeeper',
  COOK: 'cook',
  ARTISAN: 'artisan',
  CLERK: 'clerk',
  BUYER: 'buyer',
  GUARD: 'guard',
});

export const HIRED_NPC_STAFF_ROLE_LABELS_ZH = Object.freeze({
  shopkeeper: '掌柜收银',
  cook: '庖厨酿酒',
  artisan: '工匠锻造',
  clerk: '跑堂理货',
  buyer: '采买货郎',
  guard: '护院门卫',
});

export const HIRED_STAFF_MIN_DAILY_WAGE_GP = 3;
export const HIRED_STAFF_MAX_DAILY_WAGE_GP = 18;

/**
 * 23. V19 Hired or High-Affinity Assisting NPC Premises Staff Contract Base Class
 *     ('HiredNpcStaffContractBase')
 *     Covers the 6 shop/homestead roles, grounded 3~18 GP/day wages, hidden-affinity neighborly
 *     proactive wage cuts & deposit waivers (zero raw affinity numbers exposed), and daily shift timetables.
 */
export class HiredNpcStaffContractBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    const rawRole = String(config.staffRole || HIRED_NPC_STAFF_ROLES.CLERK);
    if (!Object.values(HIRED_NPC_STAFF_ROLES).includes(rawRole)) {
      throw new Error('[HiredNpcStaffContractBase] Unsupported staffRole: ' + rawRole);
    }
    this.staffRole = rawRole;
    this.roleLabelZh = HIRED_NPC_STAFF_ROLE_LABELS_ZH[rawRole];
    this.npcActorId = String(config.npcActorId || this.id);

    const rawWage = Number(config.baseDailyWageGp ?? 8);
    if (config.strictWageBounds === true && (rawWage < HIRED_STAFF_MIN_DAILY_WAGE_GP || rawWage > HIRED_STAFF_MAX_DAILY_WAGE_GP)) {
      throw new Error('[HiredNpcStaffContractBase] baseDailyWageGp out of 3~18 GP/day bounds: ' + rawWage);
    }
    this.baseDailyWageGp = Math.round(
      _clampNum(rawWage, HIRED_STAFF_MIN_DAILY_WAGE_GP, HIRED_STAFF_MAX_DAILY_WAGE_GP)
    );
    this.baseHiringDepositGp = Math.max(0, Math.round(Number(config.baseHiringDepositGp ?? (this.baseDailyWageGp * 3))));

    const roleDefaultSlotMap = {
      shopkeeper: 'counter',
      cook: 'cooking_hearth',
      artisan: 'workbench_anvil',
      clerk: 'display_shelf',
      buyer: 'storage_chest',
      guard: 'counter',
    };
    this.requiredFurnishingSlotType = String(
      config.requiredFurnishingSlotType || roleDefaultSlotMap[this.staffRole] || 'counter'
    );

    const ss = config.shiftScheduleSpec || {};
    const isNightGuard = this.staffRole === HIRED_NPC_STAFF_ROLES.GUARD && ss.nightWatch === true;
    this.shiftScheduleSpec = Object.freeze({
      shiftStartHour: _clampNum(Math.round(Number(ss.shiftStartHour ?? (isNightGuard ? 20 : 8))), 0, 23),
      shiftEndHour: _clampNum(Math.round(Number(ss.shiftEndHour ?? (isNightGuard ? 6 : 19))), 0, 23),
      mealBreakHour: _clampNum(Math.round(Number(ss.mealBreakHour ?? (isNightGuard ? 1 : 12))), 0, 23),
      weeklyRestDayIndex: _clampNum(Math.round(Number(ss.weeklyRestDayIndex ?? 6)), -1, 6),
      skillProficiencyTier: _clampNum(Math.round(Number(ss.skillProficiencyTier ?? 2)), 1, 5),
    });
  }

  evaluateHiddenAffinityContractOffer(context = {}) {
    const latentBond = _clampNum(Number(context.hiddenAffinityScore ?? 25), -50, 100);
    const sharedDeedsCount = Math.max(0, Math.round(Number(context.sharedNeighborhoodDeeds ?? 0)));
    const effectiveBond = _clampNum(latentBond + sharedDeedsCount * 6, -50, 100);

    if (effectiveBond < 0) {
      return {
        npcActorId: this.npcActorId,
        staffRole: this.staffRole,
        willingToHire: false,
        relationshipImpressionTag: 'cold_refusal',
        proactiveWageReductionPct: 0,
        depositWaived: false,
        effectiveDailyWageGp: this.baseDailyWageGp,
        effectiveDepositGp: this.baseHiringDepositGp,
        voluntaryAidShiftAvailable: false,
        utteranceZh: '眼下咱们交情尚浅，我手里还有别处营生，暂不便应下这份差事。',
        exposesRawAffinityNumber: false,
      };
    }

    if (effectiveBond >= 82) {
      const reducedWage = Math.max(0, Math.round(this.baseDailyWageGp * 0.45));
      return {
        npcActorId: this.npcActorId,
        staffRole: this.staffRole,
        willingToHire: true,
        relationshipImpressionTag: 'sworn_neighbor_aid',
        proactiveWageReductionPct: Math.round((1 - reducedWage / this.baseDailyWageGp) * 100),
        depositWaived: true,
        effectiveDailyWageGp: reducedWage,
        effectiveDepositGp: 0,
        voluntaryAidShiftAvailable: true,
        utteranceZh: '你我过命的街坊交情还提什么押金！店里忙不过来我随时过来搭把手，给口热汤喝便成。',
        exposesRawAffinityNumber: false,
      };
    }

    if (effectiveBond >= 58) {
      const reducedWage = Math.max(
        HIRED_STAFF_MIN_DAILY_WAGE_GP - 1,
        Math.round(this.baseDailyWageGp * 0.72)
      );
      return {
        npcActorId: this.npcActorId,
        staffRole: this.staffRole,
        willingToHire: true,
        relationshipImpressionTag: 'warm_street_camaraderie',
        proactiveWageReductionPct: Math.round((1 - reducedWage / this.baseDailyWageGp) * 100),
        depositWaived: true,
        effectiveDailyWageGp: reducedWage,
        effectiveDepositGp: 0,
        voluntaryAidShiftAvailable: false,
        utteranceZh: '平日里多亏你照拂街坊，契约押金就免了，日薪也按老熟人情分给你减免几成。',
        exposesRawAffinityNumber: false,
      };
    }

    return {
      npcActorId: this.npcActorId,
      staffRole: this.staffRole,
      willingToHire: true,
      relationshipImpressionTag: 'standard_guild_terms',
      proactiveWageReductionPct: 0,
      depositWaived: false,
      effectiveDailyWageGp: this.baseDailyWageGp,
      effectiveDepositGp: this.baseHiringDepositGp,
      voluntaryAidShiftAvailable: false,
      utteranceZh: '按行会规矩签立雇契，管好工位陈设，我每日准点到铺当值。',
      exposesRawAffinityNumber: false,
    };
  }

  getStaffDutyStateAtHour(hourOfDay = 10, dayOfWeek = 0) {
    const h = Math.floor(((Number(hourOfDay ?? 10) % 24) + 24) % 24);
    const d = ((Math.round(Number(dayOfWeek ?? 0)) % 7) + 7) % 7;
    const sc = this.shiftScheduleSpec;

    if (sc.weeklyRestDayIndex >= 0 && d === sc.weeklyRestDayIndex) {
      return { onDuty: false, dutyPhase: 'weekly_rest_day', efficiencyMultiplier: 0 };
    }

    const wrapsMidnight = sc.shiftStartHour > sc.shiftEndHour;
    const withinShift = wrapsMidnight
      ? (h >= sc.shiftStartHour || h < sc.shiftEndHour)
      : (h >= sc.shiftStartHour && h < sc.shiftEndHour);

    if (!withinShift) {
      return { onDuty: false, dutyPhase: 'off_shift_home', efficiencyMultiplier: 0 };
    }
    if (h === sc.mealBreakHour) {
      return { onDuty: true, dutyPhase: 'hearth_meal_break', efficiencyMultiplier: 0.35 };
    }
    return {
      onDuty: true,
      dutyPhase: 'active_station_work',
      requiredSlotType: this.requiredFurnishingSlotType,
      efficiencyMultiplier: Math.round((0.85 + sc.skillProficiencyTier * 0.15) * 100) / 100,
    };
  }
}

export const SEAFARING_PROPULSION_RIG_TYPES = Object.freeze({
  OAR_SKIFF: 'oar_skiff',
  SINGLE_MAST_LATEEN: 'single_mast_lateen',
  TWIN_MAST_SQUARE_BRIG: 'twin_mast_square_brig',
  PADDLEWHEEL_STEAM_CRAFT: 'paddlewheel_steam_craft',
});

export const SEAFARING_PROPULSION_RIG_LIST = Object.freeze(
  Object.values(SEAFARING_PROPULSION_RIG_TYPES)
);

/**
 * 24A. V19 Seafaring Micro-Voxel Vessel Archetype Base Class
 *      ('SeafaringVesselArchetypeBase')
 *      Models hull draft depth, 4 propulsion/sail rigs, polar wind-angle speed response curves,
 *      cargo hold tonnage, freshwater/ration burn, hull durability, and deck crew/pet anchors.
 */
export class SeafaringVesselArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    const rawRig = String(config.propulsionRigType || SEAFARING_PROPULSION_RIG_TYPES.SINGLE_MAST_LATEEN);
    this.propulsionRigType = SEAFARING_PROPULSION_RIG_LIST.includes(rawRig)
      ? rawRig
      : SEAFARING_PROPULSION_RIG_TYPES.SINGLE_MAST_LATEEN;

    this.draftDepthM = Math.round(_clampNum(Number(config.draftDepthM ?? 1.25), 0.3, 5.5) * 100) / 100;
    this.hullLengthM = Math.round(Math.max(3.6, Number(config.hullLengthM ?? 11.5)) * 100) / 100;
    this.beamWidthM = Math.round(Math.max(1.4, Number(config.beamWidthM ?? 3.8)) * 100) / 100;
    this.baseCruiseSpeedMps = Math.round(Math.max(1.5, Number(config.baseCruiseSpeedMps ?? 6.2)) * 100) / 100;
    this.maxHullDurability = Math.max(40, Math.round(Number(config.maxHullDurability ?? 180)));
    this.voxelSize = Number(config.voxelSize ?? 0.14);

    const lg = config.logisticsSpec || {};
    this.logisticsSpec = Object.freeze({
      cargoCapacityKg: Math.max(60, Math.round(Number(lg.cargoCapacityKg ?? 650))),
      cargoHoldSlots: Math.max(4, Math.round(Number(lg.cargoHoldSlots ?? 18))),
      freshWaterCapacityLiters: Math.max(15, Math.round(Number(lg.freshWaterCapacityLiters ?? 160))),
      rationCapacityUnits: Math.max(10, Math.round(Number(lg.rationCapacityUnits ?? 90))),
      waterBurnPerCrewPerDayLiters: Math.max(0.5, Number(lg.waterBurnPerCrewPerDayLiters ?? 2.5)),
      rationBurnPerCrewPerDayUnits: Math.max(0.5, Number(lg.rationBurnPerCrewPerDayUnits ?? 1.5)),
      maxCrewAndCompanions: Math.max(1, Math.round(Number(lg.maxCrewAndCompanions ?? 6))),
    });

    const halfL = this.hullLengthM * 0.5;
    const halfB = this.beamWidthM * 0.5;
    const defaultStations = [
      { stationId: 'helm_stern', role: 'helm', labelZh: '船尾舵柄操舟位', localOffset: { x: 0, y: 0.95, z: -halfL * 0.68 } },
      { stationId: 'mast_trim', role: 'sail_trim', labelZh: '主桅缭绳操帆位', localOffset: { x: 0, y: 0.85, z: 0.15 } },
      { stationId: 'port_companion', role: 'crew_deck', labelZh: '左舷同伴观海位', localOffset: { x: -halfB * 0.58, y: 0.85, z: halfL * 0.18 } },
      { stationId: 'starboard_companion', role: 'crew_deck', labelZh: '右舷同伴警戒位', localOffset: { x: halfB * 0.58, y: 0.85, z: -halfL * 0.15 } },
      { stationId: 'prow_pet_perch', role: 'pet_station', labelZh: '船首宠物迎风站位', localOffset: { x: 0, y: 1.05, z: halfL * 0.76 } },
    ];
    const stations = Array.isArray(config.deckStationAnchors) && config.deckStationAnchors.length > 0
      ? config.deckStationAnchors
      : defaultStations;

    this.deckStationAnchors = Object.freeze(
      stations.map((st, idx) =>
        Object.freeze({
          stationId: String(st.stationId || ('deck_slot_' + (idx + 1))),
          role: String(st.role || 'crew_deck'),
          labelZh: String(st.labelZh || '甲板站位'),
          localOffset: Object.freeze({
            x: Math.round(Number(st.localOffset?.x ?? 0) * 1000) / 1000,
            y: Math.round(Number(st.localOffset?.y ?? 0.9) * 1000) / 1000,
            z: Math.round(Number(st.localOffset?.z ?? 0) * 1000) / 1000,
          }),
        })
      )
    );
  }

  /**
   * Polar wind-angle speed multiplier:
   * windAngleRad = 0 -> dead tailwind (顺风)
   * windAngleRad = PI/2 -> beam crosswind (正侧风)
   * windAngleRad = PI -> dead headwind (正逆风)
   */
  evaluateWindSailPolarMultiplier(windAngleRad = 0, sailTrim = 0.5) {
    const raw = Number(windAngleRad ?? 0);
    const absAngle = Math.abs(Math.atan2(Math.sin(raw), Math.cos(raw))); // [0, PI]
    const trim = _clampNum(Number(sailTrim ?? 0.5), 0.0, 1.0);
    const idealTrim = 1.0 - absAngle / Math.PI; // 1.0 open sheets on tailwind, 0.0 close-hauled upwind
    const trimEfficiency = 1.0 - 0.28 * Math.abs(trim - idealTrim);

    let polarBase = 1.0;
    if (this.propulsionRigType === SEAFARING_PROPULSION_RIG_TYPES.OAR_SKIFF) {
      // Oar propulsion maintains steady progress even into headwinds
      polarBase = 1.08 - 0.34 * (absAngle / Math.PI);
      return Math.round(_clampNum(polarBase, 0.55, 1.15) * 1000) / 1000;
    }

    if (this.propulsionRigType === SEAFARING_PROPULSION_RIG_TYPES.PADDLEWHEEL_STEAM_CRAFT) {
      // Mechanical paddlewheel maintains strong headway against headwinds
      polarBase = 1.22 - 0.36 * (absAngle / Math.PI);
      return Math.round(_clampNum(polarBase * (0.94 + 0.06 * trimEfficiency), 0.76, 1.25) * 1000) / 1000;
    }

    if (this.propulsionRigType === SEAFARING_PROPULSION_RIG_TYPES.SINGLE_MAST_LATEEN) {
      // Lateen triangular sail peaks on beam / close reach (~65~95 deg) and points high upwind (~40 deg from headwind)
      const deg = (absAngle * 180) / Math.PI;
      if (deg <= 95) {
        polarBase = 1.05 + Math.sin((deg / 95) * (Math.PI * 0.5)) * 0.28;
      } else if (deg <= 145) {
        const t = (deg - 95) / 50;
        polarBase = 1.33 * (1 - t) + 0.62 * t;
      } else {
        const t = (deg - 145) / 35;
        polarBase = 0.62 * (1 - t) + 0.20 * t;
      }
      return Math.round(_clampNum(polarBase * trimEfficiency, 0.16, 1.38) * 1000) / 1000;
    }

    // TWIN_MAST_SQUARE_BRIG: fastest running before tailwind/broad reach, poor dead into headwind
    const deg = (absAngle * 180) / Math.PI;
    if (deg <= 60) {
      polarBase = 1.44 - Math.abs(deg - 25) * 0.0025;
    } else if (deg <= 120) {
      const t = (deg - 60) / 60;
      polarBase = 1.35 * (1 - t) + 0.72 * t;
    } else {
      const t = (deg - 120) / 60;
      polarBase = 0.72 * (1 - t) + 0.14 * t;
    }
    return Math.round(_clampNum(polarBase * trimEfficiency, 0.12, 1.48) * 1000) / 1000;
  }

  simulateVoyageProvisionsAndDraft(params = {}) {
    const crewCount = Math.max(1, Math.round(Number(params.crewCount ?? 4)));
    const petCount = Math.max(0, Math.round(Number(params.petCount ?? 0)));
    const hoursAtSea = Math.max(0, Number(params.hoursAtSea ?? 6));
    const seaDepthM = Number(params.seaDepthM ?? 12.0);
    const windAngleRad = Number(params.windAngleRad ?? 0.6);
    const sailTrim = Number(params.sailTrim ?? 0.7);

    const days = hoursAtSea / 24;
    const effectiveHeadcount = crewCount + petCount * 0.35;
    const waterConsumedLiters = Math.round(effectiveHeadcount * this.logisticsSpec.waterBurnPerCrewPerDayLiters * days * 100) / 100;
    const rationsConsumedUnits = Math.round(effectiveHeadcount * this.logisticsSpec.rationBurnPerCrewPerDayUnits * days * 100) / 100;
    const groundedOnShoal = seaDepthM < this.draftDepthM + 0.15;
    const polarMult = this.evaluateWindSailPolarMultiplier(windAngleRad, sailTrim);

    return {
      vesselId: this.id,
      draftDepthM: this.draftDepthM,
      seaDepthM,
      groundedOnShoal,
      polarMultiplier: polarMult,
      effectiveSpeedMps: groundedOnShoal ? 0 : Math.round(this.baseCruiseSpeedMps * polarMult * 100) / 100,
      waterConsumedLiters,
      rationsConsumedUnits,
      hullScrapeDamage: groundedOnShoal ? Math.max(4, Math.round((this.draftDepthM + 0.15 - seaDepthM) * 18)) : 0,
    };
  }

  getDeckStationAnchors(worldPlacement = {}) {
    const wx = Number(worldPlacement.x ?? 0);
    const wy = Number(worldPlacement.y ?? 0);
    const wz = Number(worldPlacement.z ?? 0);
    const rotY = Number(worldPlacement.rotationY ?? 0);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);

    return this.deckStationAnchors.map((st) => ({
      stationId: st.stationId,
      role: st.role,
      labelZh: st.labelZh,
      localOffset: { ...st.localOffset },
      worldPos: {
        x: Math.round((wx + st.localOffset.x * cosY + st.localOffset.z * sinY) * 1000) / 1000,
        y: Math.round((wy + st.localOffset.y) * 1000) / 1000,
        z: Math.round((wz - st.localOffset.x * sinY + st.localOffset.z * cosY) * 1000) / 1000,
      },
    }));
  }
}

/**
 * 24B. V19 Offshore Island & Open-Sea Encounter Polymorphic Base Class
 *      ('OffshoreIslandAndSeaEncounterBase')
 */
export class OffshoreIslandAndSeaEncounterBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    this.siteKind = String(config.siteKind || 'offshore_island'); // 'offshore_island' | 'sea_shoal_wreck' | 'pelagic_fauna_pod' | 'maritime_merchant_hail' | 'pirate_ambush_reef'
    this.minOffshoreDistanceM = Math.max(80, Number(config.minOffshoreDistanceM ?? 240));
    this.anchorageDepthM = Math.round(_clampNum(Number(config.anchorageDepthM ?? 1.8), 0.45, 18.0) * 100) / 100;
    this.islandFootprintRadiusM = Math.max(12, Number(config.islandFootprintRadiusM ?? 42));
    this.freshWaterSpringAvailable = Boolean(config.freshWaterSpringAvailable ?? (this.siteKind === 'offshore_island'));
    this.nativeFaunaIds = Object.freeze(Array.isArray(config.nativeFaunaIds) ? [...config.nativeFaunaIds] : []);
    this.salvageAndResourceIds = Object.freeze(Array.isArray(config.salvageAndResourceIds) ? [...config.salvageAndResourceIds] : []);
    this.landingCoveLocalOffset = Object.freeze({
      x: Number(config.landingCoveLocalOffset?.x ?? 0),
      y: Number(config.landingCoveLocalOffset?.y ?? 0.35),
      z: Number(config.landingCoveLocalOffset?.z ?? this.islandFootprintRadiusM * 0.85),
    });
  }

  canVesselAnchorDirectly(vessel) {
    const vesselDraft = Number(vessel?.draftDepthM ?? 1.2);
    const directDockAllowed = this.anchorageDepthM >= vesselDraft + 0.2;
    return {
      siteId: this.id,
      siteKind: this.siteKind,
      anchorageDepthM: this.anchorageDepthM,
      vesselDraftM: vesselDraft,
      directDockAllowed,
      requiresRowboatLanding: !directDockAllowed,
      freshWaterSpringAvailable: this.freshWaterSpringAvailable,
    };
  }
}

export const SUBTERRANEAN_FOUR_FACTIONS = Object.freeze({
  DEEP_FORGE_DWARVEN_GUILD: 'deep_forge_dwarven_guild',
  SPORELIGHT_MYCONID_COMMUNE: 'sporelight_myconid_commune',
  SUNKEN_CROWN_REMNANT_WARDENS: 'sunken_crown_remnant_wardens',
  SHADOW_CARAVAN_FREE_DELVERS: 'shadow_caravan_free_delvers',
});

export const SUBTERRANEAN_FOUR_FACTION_LIST = Object.freeze(
  Object.values(SUBTERRANEAN_FOUR_FACTIONS)
);

export const SUBTERRANEAN_ENCLAVE_MIN_SPACING_M = 260;
export const SUBTERRANEAN_MAX_DENSITY_RATIO_VS_SURFACE = 0.28;

export const SUBTERRANEAN_INFRASTRUCTURE_ANCHOR_TYPES = Object.freeze({
  UNDERGROUND_RIVER_WHARF: 'underground_river_wharf',
  GEOTHERMAL_MINE_RAIL: 'geothermal_mine_rail',
  KARST_CISTERN_CROSSING: 'karst_cistern_crossing',
});

/**
 * 25. V19 Sparse Subterranean Faction World & Causal Enclave Generation Base Class
 *     ('SubterraneanSparseEnclaveBase')
 *     Strictly enforces subterranean settlement sparsity (inter-enclave spacing >= 260m,
 *     building coverage density <= 0.28x surface settlements), 4 subterranean factions,
 *     underground river wharf / geothermal mine-rail siting causality, and physical trade/rest stations.
 */
export class SubterraneanSparseEnclaveBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super(config);

    const rawFaction = String(config.subterraneanFactionId || SUBTERRANEAN_FOUR_FACTIONS.DEEP_FORGE_DWARVEN_GUILD);
    if (!SUBTERRANEAN_FOUR_FACTION_LIST.includes(rawFaction)) {
      throw new Error('[SubterraneanSparseEnclaveBase] Unknown subterraneanFactionId: ' + rawFaction);
    }
    this.subterraneanFactionId = rawFaction;

    const rawSpacing = Number(config.minEnclaveSpacingM ?? 285);
    if (config.strictSparsityBounds === true && rawSpacing < SUBTERRANEAN_ENCLAVE_MIN_SPACING_M) {
      throw new Error('[SubterraneanSparseEnclaveBase] minEnclaveSpacingM must be >= 260m, got ' + rawSpacing);
    }
    this.minEnclaveSpacingM = Math.max(SUBTERRANEAN_ENCLAVE_MIN_SPACING_M, rawSpacing);

    const rawDensityRatio = Number(config.coverageDensityRatioVsSurface ?? 0.22);
    if (config.strictSparsityBounds === true && rawDensityRatio > SUBTERRANEAN_MAX_DENSITY_RATIO_VS_SURFACE) {
      throw new Error('[SubterraneanSparseEnclaveBase] coverageDensityRatioVsSurface must be <= 0.28, got ' + rawDensityRatio);
    }
    this.coverageDensityRatioVsSurface = Math.round(
      _clampNum(rawDensityRatio, 0.04, SUBTERRANEAN_MAX_DENSITY_RATIO_VS_SURFACE) * 1000
    ) / 1000;

    this.targetStratumIndices = Object.freeze(
      Array.isArray(config.targetStratumIndices) && config.targetStratumIndices.length > 0
        ? [...config.targetStratumIndices]
        : [2, 3, 4]
    );

    this.causalInfrastructureType = String(
      config.causalInfrastructureType || SUBTERRANEAN_INFRASTRUCTURE_ANCHOR_TYPES.UNDERGROUND_RIVER_WHARF
    );
    this.maxBuildingCount = Math.max(1, Math.min(6, Math.round(Number(config.maxBuildingCount ?? 3))));
    this.enclaveRadiusM = Math.max(18, Number(config.enclaveRadiusM ?? 34));

    const defaultStations = [
      {
        stationId: this.id + '_barter_counter',
        stationType: 'trade_counter',
        labelZh: '地下矿灯实物交易台',
        localOffset: { x: 2.6, y: 0.0, z: 1.8 },
      },
      {
        stationId: this.id + '_campfire_rest',
        stationType: 'rest_hearth_bunk',
        labelZh: '石龛避风火塘与歇脚铺位',
        localOffset: { x: -2.8, y: 0.0, z: -1.6 },
      },
      {
        stationId: this.id + '_infra_hub',
        stationType: this.causalInfrastructureType,
        labelZh:
          this.causalInfrastructureType === SUBTERRANEAN_INFRASTRUCTURE_ANCHOR_TYPES.GEOTHERMAL_MINE_RAIL
            ? '地热矿轨转盘栈桥'
            : '暗河石阶系舟码头',
        localOffset: { x: 0.0, y: -0.35, z: 5.4 },
      },
    ];

    this.tradeAndRestStations = Object.freeze(
      (Array.isArray(config.tradeAndRestStations) && config.tradeAndRestStations.length > 0
        ? config.tradeAndRestStations
        : defaultStations
      ).map((st, idx) =>
        Object.freeze({
          stationId: String(st.stationId || (this.id + '_station_' + (idx + 1))),
          stationType: String(st.stationType || 'trade_counter'),
          labelZh: String(st.labelZh || '地下聚落交互位'),
          localOffset: Object.freeze({
            x: Number(st.localOffset?.x ?? 0),
            y: Number(st.localOffset?.y ?? 0),
            z: Number(st.localOffset?.z ?? 0),
          }),
        })
      )
    );
  }

  evaluateSubterraneanEnclaveSiting(candidateSite = {}, existingEnclaves = []) {
    const cx = Number(candidateSite.x ?? 0);
    const cz = Number(candidateSite.z ?? 0);
    const stratumIndex = Number(candidateSite.stratumIndex ?? this.targetStratumIndices[0] ?? 2);
    const surfaceRefCoverage = Math.max(0.05, Number(candidateSite.surfaceReferenceCoverage ?? 0.42));
    const proposedBuildingFootprintM2 = Math.max(16, Number(candidateSite.proposedBuildingFootprintM2 ?? 96));
    const enclaveAreaM2 = Math.PI * this.enclaveRadiusM * this.enclaveRadiusM;
    const enclaveCoverage = proposedBuildingFootprintM2 / enclaveAreaM2;
    const effectiveRatioVsSurface = Math.round((enclaveCoverage / surfaceRefCoverage) * 1000) / 1000;

    const reasons = [];
    if (!this.targetStratumIndices.includes(stratumIndex)) {
      reasons.push('incompatible_stratum_index');
    }

    let nearestDistM = Infinity;
    for (const other of existingEnclaves) {
      const dist = Math.hypot(cx - Number(other.x ?? 0), cz - Number(other.z ?? 0));
      if (dist < nearestDistM) nearestDistM = dist;
      const requiredSpacing = Math.max(
        this.minEnclaveSpacingM,
        Number(other.minEnclaveSpacingM ?? SUBTERRANEAN_ENCLAVE_MIN_SPACING_M)
      );
      if (dist < requiredSpacing) {
        reasons.push('violates_min_260m_sparse_enclave_spacing');
        break;
      }
    }

    if (effectiveRatioVsSurface > this.coverageDensityRatioVsSurface || effectiveRatioVsSurface > SUBTERRANEAN_MAX_DENSITY_RATIO_VS_SURFACE) {
      reasons.push('exceeds_0.28x_surface_coverage_density_cap');
    }

    if (this.causalInfrastructureType === SUBTERRANEAN_INFRASTRUCTURE_ANCHOR_TYPES.UNDERGROUND_RIVER_WHARF) {
      if (!candidateSite.nearUndergroundRiver) {
        reasons.push('wharf_enclave_requires_underground_riverbank');
      }
    } else if (this.causalInfrastructureType === SUBTERRANEAN_INFRASTRUCTURE_ANCHOR_TYPES.GEOTHERMAL_MINE_RAIL) {
      if (!candidateSite.nearGeothermalVeinOrOreTerrace) {
        reasons.push('mine_rail_enclave_requires_geothermal_or_ore_terrace');
      }
    }

    if (Number(candidateSite.headroomM ?? 14) < 7.5) {
      reasons.push('insufficient_cavern_headroom');
    }

    return {
      enclaveId: this.id,
      subterraneanFactionId: this.subterraneanFactionId,
      valid: reasons.length === 0,
      reasons,
      nearestExistingEnclaveDistM: Number.isFinite(nearestDistM) ? Math.round(nearestDistM * 100) / 100 : null,
      enforcedMinSpacingM: this.minEnclaveSpacingM,
      effectiveDensityRatioVsSurface: effectiveRatioVsSurface,
      maxAllowedDensityRatioVsSurface: this.coverageDensityRatioVsSurface,
      causalInfrastructureType: this.causalInfrastructureType,
    };
  }

  getEnclaveTradeAndRestAnchors(worldPlacement = {}) {
    const wx = Number(worldPlacement.x ?? 0);
    const wy = Number(worldPlacement.y ?? 0);
    const wz = Number(worldPlacement.z ?? 0);
    const rotY = Number(worldPlacement.rotationY ?? 0);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);

    return this.tradeAndRestStations.map((st) => ({
      stationId: st.stationId,
      stationType: st.stationType,
      labelZh: st.labelZh,
      subterraneanFactionId: this.subterraneanFactionId,
      localOffset: { ...st.localOffset },
      worldPos: {
        x: Math.round((wx + st.localOffset.x * cosY + st.localOffset.z * sinY) * 1000) / 1000,
        y: Math.round((wy + st.localOffset.y) * 1000) / 1000,
        z: Math.round((wz - st.localOffset.x * sinY + st.localOffset.z * cosY) * 1000) / 1000,
      },
    }));
  }
}

/**
 * Unified Singleton Content Registry - Wires every expansion module into live 3D gameplay.
 */
export class WorldContentRegistry {
  constructor() {
    this.races = new Map();
    this.classes = new Map();
    this.spellsAndActions = new Map();
    this.biomes = new Map();
    this.architecturalComplexes = new Map();
    this.creatureSculpts = new Map();
    this.factions = new Map();
    this.questChains = new Map();
    this.puzzlesAndCompanions = new Map();
    this.setPieces = new Map();
    // V11 Polity Nations, Logical Urban Layout Planners & Building Archetypes
    this.polities = new Map();
    this.settlementPlanners = new Map();
    this.buildingArchetypes = new Map();
    this.proceduralSettlements = new Map();
    // V18 Isekai Labyrinth Ecology, Subterranean Biomes, Houses, Monster Cuisine, Relics, Sagas & Volumetric Weather
    this.isekaiMonsterEcologies = new Map();
    this.subterraneanStrataBiomes = new Map();
    this.labyrinthInhabitedStructures = new Map();
    this.monsterCulinaryEntries = new Map();
    this.isekaiRelicsAndArtifacts = new Map();
    this.interconnectedSagaNodes = new Map();
    this.volumetricWeatherProfiles = new Map();
    // V19 Asymmetric Architecture, Plain Fauna, Pets, Leased Premises, Furnishings, Staff, Seafaring & Sparse Underworld
    this.architecturalMassingArchetypes = new Map();
    this.naturalFaunaArchetypes = new Map();
    this.tameablePetArchetypes = new Map();
    this.leasablePremisesArchetypes = new Map();
    this.interiorFurnishings = new Map();
    this.hiredNpcStaffContracts = new Map();
    this.seafaringVessels = new Map();
    this.offshoreIslandsAndSeaEncounters = new Map();
    this.subterraneanSparseEnclaves = new Map();
  }

  registerRace(raceObj) {
    const inst = raceObj instanceof RaceAndSubraceBase ? raceObj : new RaceAndSubraceBase(raceObj);
    this.races.set(inst.id, inst);
    return inst;
  }

  registerClass(clsObj) {
    const inst = clsObj instanceof ClassAndSubclassBase ? clsObj : new ClassAndSubclassBase(clsObj);
    this.classes.set(inst.id, inst);
    return inst;
  }

  registerSpellOrAction(spellDef) {
    if (spellDef && spellDef.id) {
      this.spellsAndActions.set(spellDef.id, spellDef);
    }
    return spellDef;
  }

  registerBiome(biomeObj) {
    const inst = biomeObj instanceof BiomeAndLandformBase ? biomeObj : new BiomeAndLandformBase(biomeObj);
    this.biomes.set(inst.id, inst);
    return inst;
  }

  registerArchitecturalComplex(complexObj) {
    const inst = complexObj instanceof ArchitecturalComplexBase ? complexObj : new ArchitecturalComplexBase(complexObj);
    this.architecturalComplexes.set(inst.id, inst);
    return inst;
  }

  registerCreatureSculpt(creatureObj) {
    const inst = creatureObj instanceof ArticulatedCreatureSculptBase ? creatureObj : new ArticulatedCreatureSculptBase(creatureObj);
    this.creatureSculpts.set(inst.id, inst);
    return inst;
  }

  registerFaction(factionObj) {
    const inst = factionObj instanceof FactionTerritoryBase ? factionObj : new FactionTerritoryBase(factionObj);
    this.factions.set(inst.id, inst);
    return inst;
  }

  registerQuestChain(questObj) {
    const inst = questObj instanceof QuestChainGraphBase ? questObj : new QuestChainGraphBase(questObj);
    this.questChains.set(inst.id, inst);
    return inst;
  }

  registerPuzzleOrCompanion(entry) {
    if (entry && entry.id) this.puzzlesAndCompanions.set(entry.id, entry);
    return entry;
  }

  registerSetPiece(piece) {
    if (piece && piece.id) this.setPieces.set(piece.id, piece);
    return piece;
  }

  registerPolity(polityObj) {
    const inst = polityObj instanceof PolityNationArchetype ? polityObj : new PolityNationArchetype(polityObj);
    this.polities.set(inst.id, inst);
    return inst;
  }

  registerSettlementPlanner(plannerObj) {
    const inst = plannerObj instanceof SettlementLayoutPlannerBase ? plannerObj : new SettlementLayoutPlannerBase(plannerObj);
    this.settlementPlanners.set(inst.id, inst);
    return inst;
  }

  registerBuildingArchetype(buildingObj) {
    const inst = buildingObj instanceof ArchitecturalBuildingBase ? buildingObj : new ArchitecturalBuildingBase(buildingObj);
    this.buildingArchetypes.set(inst.id, inst);
    return inst;
  }

  registerProceduralSettlement(settlementRecord) {
    if (settlementRecord && settlementRecord.id) {
      this.proceduralSettlements.set(settlementRecord.id, settlementRecord);
    }
    return settlementRecord;
  }

  registerIsekaiMonsterEcology(ecologyObj) {
    const inst =
      ecologyObj instanceof IsekaiMonsterEcologyArchetypeBase
        ? ecologyObj
        : new IsekaiMonsterEcologyArchetypeBase(ecologyObj);
    this.isekaiMonsterEcologies.set(inst.id, inst);
    return inst;
  }

  registerSubterraneanStratumBiome(stratumObj) {
    const inst =
      stratumObj instanceof SubterraneanStratumBiomeBase
        ? stratumObj
        : new SubterraneanStratumBiomeBase(stratumObj);
    this.subterraneanStrataBiomes.set(inst.id, inst);
    return inst;
  }

  registerLabyrinthInhabitedStructure(structureObj) {
    const inst =
      structureObj instanceof LabyrinthInhabitedStructureBase
        ? structureObj
        : new LabyrinthInhabitedStructureBase(structureObj);
    this.labyrinthInhabitedStructures.set(inst.id, inst);
    return inst;
  }

  registerMonsterCulinaryEntry(culinaryObj) {
    const inst =
      culinaryObj instanceof MonsterCulinaryIngredientAndDishBase
        ? culinaryObj
        : new MonsterCulinaryIngredientAndDishBase(culinaryObj);
    this.monsterCulinaryEntries.set(inst.id, inst);
    return inst;
  }

  registerIsekaiRelicOrArtifact(artifactObj) {
    const inst =
      artifactObj instanceof IsekaiRelicAndGuildArtifactBase
        ? artifactObj
        : new IsekaiRelicAndGuildArtifactBase(artifactObj);
    this.isekaiRelicsAndArtifacts.set(inst.id, inst);
    return inst;
  }

  registerInterconnectedSagaNode(nodeObj) {
    const inst =
      nodeObj instanceof InterconnectedSagaThreadNodeBase
        ? nodeObj
        : new InterconnectedSagaThreadNodeBase(nodeObj);
    this.interconnectedSagaNodes.set(inst.id, inst);
    return inst;
  }

  registerVolumetricWeatherProfile(weatherObj) {
    const inst =
      weatherObj instanceof VolumetricWeatherCurtainProfileBase
        ? weatherObj
        : new VolumetricWeatherCurtainProfileBase(weatherObj);
    this.volumetricWeatherProfiles.set(inst.id, inst);
    return inst;
  }

  registerArchitecturalMassingArchetype(massingObj) {
    const inst =
      massingObj instanceof ArchitecturalMassingAndDecayBase
        ? massingObj
        : new ArchitecturalMassingAndDecayBase(massingObj);
    this.architecturalMassingArchetypes.set(inst.id, inst);
    return inst;
  }

  registerNaturalFaunaArchetype(faunaObj) {
    const inst =
      faunaObj instanceof NaturalFaunaSizeTierArchetypeBase
        ? faunaObj
        : new NaturalFaunaSizeTierArchetypeBase(faunaObj);
    this.naturalFaunaArchetypes.set(inst.id, inst);
    return inst;
  }

  registerTameablePetArchetype(petObj) {
    const inst =
      petObj instanceof TameablePetArchetypeBase
        ? petObj
        : new TameablePetArchetypeBase(petObj);
    this.tameablePetArchetypes.set(inst.id, inst);
    return inst;
  }

  registerLeasablePremisesArchetype(premisesObj) {
    const inst =
      premisesObj instanceof LeasablePremisesArchetypeBase
        ? premisesObj
        : new LeasablePremisesArchetypeBase(premisesObj);
    this.leasablePremisesArchetypes.set(inst.id, inst);
    return inst;
  }

  registerPlaceableInteriorFurnishing(furnishingObj) {
    const inst =
      furnishingObj instanceof PlaceableInteriorFurnishingBase
        ? furnishingObj
        : new PlaceableInteriorFurnishingBase(furnishingObj);
    this.interiorFurnishings.set(inst.id, inst);
    return inst;
  }

  registerHiredNpcStaffContract(staffObj) {
    const inst =
      staffObj instanceof HiredNpcStaffContractBase
        ? staffObj
        : new HiredNpcStaffContractBase(staffObj);
    this.hiredNpcStaffContracts.set(inst.id, inst);
    return inst;
  }

  registerSeafaringVesselArchetype(vesselObj) {
    const inst =
      vesselObj instanceof SeafaringVesselArchetypeBase
        ? vesselObj
        : new SeafaringVesselArchetypeBase(vesselObj);
    this.seafaringVessels.set(inst.id, inst);
    return inst;
  }

  registerOffshoreIslandOrSeaEncounter(siteObj) {
    const inst =
      siteObj instanceof OffshoreIslandAndSeaEncounterBase
        ? siteObj
        : new OffshoreIslandAndSeaEncounterBase(siteObj);
    this.offshoreIslandsAndSeaEncounters.set(inst.id, inst);
    return inst;
  }

  registerSubterraneanSparseEnclave(enclaveObj) {
    const inst =
      enclaveObj instanceof SubterraneanSparseEnclaveBase
        ? enclaveObj
        : new SubterraneanSparseEnclaveBase(enclaveObj);
    this.subterraneanSparseEnclaves.set(inst.id, inst);
    return inst;
  }

  getSummaryCounts() {
    return {
      races: this.races.size,
      classes: this.classes.size,
      spellsAndActions: this.spellsAndActions.size,
      biomes: this.biomes.size,
      architecturalComplexes: this.architecturalComplexes.size,
      creatureSculpts: this.creatureSculpts.size,
      factions: this.factions.size,
      questChains: this.questChains.size,
      puzzlesAndCompanions: this.puzzlesAndCompanions.size,
      setPieces: this.setPieces.size,
      polities: this.polities.size,
      settlementPlanners: this.settlementPlanners.size,
      buildingArchetypes: this.buildingArchetypes.size,
      proceduralSettlements: this.proceduralSettlements.size,
      isekaiMonsterEcologies: this.isekaiMonsterEcologies.size,
      subterraneanStrataBiomes: this.subterraneanStrataBiomes.size,
      labyrinthInhabitedStructures: this.labyrinthInhabitedStructures.size,
      monsterCulinaryEntries: this.monsterCulinaryEntries.size,
      isekaiRelicsAndArtifacts: this.isekaiRelicsAndArtifacts.size,
      interconnectedSagaNodes: this.interconnectedSagaNodes.size,
      volumetricWeatherProfiles: this.volumetricWeatherProfiles.size,
      architecturalMassingArchetypes: this.architecturalMassingArchetypes.size,
      naturalFaunaArchetypes: this.naturalFaunaArchetypes.size,
      tameablePetArchetypes: this.tameablePetArchetypes.size,
      leasablePremisesArchetypes: this.leasablePremisesArchetypes.size,
      interiorFurnishings: this.interiorFurnishings.size,
      hiredNpcStaffContracts: this.hiredNpcStaffContracts.size,
      seafaringVessels: this.seafaringVessels.size,
      offshoreIslandsAndSeaEncounters: this.offshoreIslandsAndSeaEncounters.size,
      subterraneanSparseEnclaves: this.subterraneanSparseEnclaves.size,
    };
  }
}

export const GLOBAL_CONTENT_REGISTRY = new WorldContentRegistry();

/* ============================================================================
 * V18 Default Polymorphic Registration Factories & Self-Check Contract Validator
 * ========================================================================== */

export function createIsekaiMonsterEcologyArchetype(config, registry = null) {
  const inst = new IsekaiMonsterEcologyArchetypeBase(config);
  if (registry) registry.registerIsekaiMonsterEcology(inst);
  return inst;
}

export function createSubterraneanStratumBiome(config, registry = null) {
  const inst = new SubterraneanStratumBiomeBase(config);
  if (registry) registry.registerSubterraneanStratumBiome(inst);
  return inst;
}

export function createLabyrinthInhabitedStructure(config, registry = null) {
  const inst = new LabyrinthInhabitedStructureBase(config);
  if (registry) registry.registerLabyrinthInhabitedStructure(inst);
  return inst;
}

export function createMonsterCulinaryEntry(config, registry = null) {
  const inst = new MonsterCulinaryIngredientAndDishBase(config);
  if (registry) registry.registerMonsterCulinaryEntry(inst);
  return inst;
}

export function createIsekaiRelicOrArtifact(config, registry = null) {
  const inst = new IsekaiRelicAndGuildArtifactBase(config);
  if (registry) registry.registerIsekaiRelicOrArtifact(inst);
  return inst;
}

export function createInterconnectedSagaNode(config, registry = null) {
  const inst = new InterconnectedSagaThreadNodeBase(config);
  if (registry) registry.registerInterconnectedSagaNode(inst);
  return inst;
}

export function createVolumetricWeatherProfile(config, registry = null) {
  const inst = new VolumetricWeatherCurtainProfileBase(config);
  if (registry) registry.registerVolumetricWeatherProfile(inst);
  return inst;
}

export function registerV18ContentBundle(bundle = {}, registry = GLOBAL_CONTENT_REGISTRY) {
  const target = registry || GLOBAL_CONTENT_REGISTRY;
  for (const m of bundle.monsterEcologies || []) target.registerIsekaiMonsterEcology(m);
  for (const s of bundle.subterraneanStrata || []) target.registerSubterraneanStratumBiome(s);
  for (const h of bundle.labyrinthStructures || []) target.registerLabyrinthInhabitedStructure(h);
  for (const c of bundle.culinaryEntries || []) target.registerMonsterCulinaryEntry(c);
  for (const r of bundle.relicsAndArtifacts || []) target.registerIsekaiRelicOrArtifact(r);
  for (const n of bundle.sagaNodes || []) target.registerInterconnectedSagaNode(n);
  for (const w of bundle.weatherProfiles || []) target.registerVolumetricWeatherProfile(w);
  return target.getSummaryCounts();
}

/**
 * Self-verifies all 7 V18 polymorphic base-class contracts, deterministic noise/dissection
 * pipelines, -2.4m anti-floating subterranean house anchoring, F~SSS guild plate gates,
 * causal saga ripple mutations, and 12-state volumetric weather accumulation math.
 */
export function validateV18PolymorphicContracts(options = {}) {
  const sandboxRegistry = options.registerIntoGlobal ? GLOBAL_CONTENT_REGISTRY : new WorldContentRegistry();
  const failures = [];
  const check = (cond, msg) => {
    if (!cond) failures.push(msg);
  };

  // 1. IsekaiMonsterEcologyArchetypeBase (Living Armor + Mandrake + Slime + Cockatrice mechanisms)
  const livingArmor = createIsekaiMonsterEcologyArchetype(
    {
      id: 'v18_contract_living_armor',
      name: '群体软体寄生活动铠甲',
      primaryStratumIndex: 2,
      dietCategory: 'symbiotic_colonial',
      circadianHabit: 'subterranean_aseasonal',
      magicStoneTier: 'C',
      ecologicalWeaknesses: [
        {
          id: 'wk_living_armor_smoke_hotwater',
          mechanismType: 'smoke_or_boiling_water',
          triggerTags: ['smoke', 'hot_water', 'steam'],
          checkSkill: '求生',
          checkDc: 12,
          damageMultiplier: 1.65,
          disablesAbilityId: 'coordinated_shield_wall',
          bonusDissectionMod: 5,
          effectSummaryZh: '以烟熏或滚水迫使铠甲缝隙内的群体软体生物松脱',
        },
      ],
      culinaryAnatomyParts: [
        {
          partId: 'living_armor_abalone_muscle',
          nameZh: '活动铠甲贝柱软肉',
          ingredientId: 'ing_armor_mollusk_muscle',
          baseYield: 2,
          maxYield: 4,
          minDissectionDc: 11,
          primeCutDc: 16,
          requiresEcologicalCounter: true,
          requiresDetoxOrPrep: true,
          prepMethodHint: 'deshell',
        },
      ],
    },
    sandboxRegistry
  );
  const wkRes = livingArmor.evaluateEcologicalWeaknessTrigger({ tags: ['hot_water'], skillRoll: 15 });
  check(wkRes.triggered && wkRes.allChecksPassed && wkRes.effectiveDamageMultiplier === 1.65, 'Ecology weakness trigger failed');
  const harvestRes = livingArmor.getHarvestableCulinaryParts(14, { usedEcologicalWeakness: true });
  check(harvestRes.totalPartsCount >= 2 && harvestRes.magicStoneDrop.tier === 'C', 'Culinary dissection harvest failed');

  // 2. SubterraneanStratumBiomeBase
  const stratum2 = createSubterraneanStratumBiome(
    {
      id: 'v18_contract_stratum_2_karst_river',
      name: '第二生态层：钟乳石阶地与荧光暗河',
      stratumIndex: 2,
      terrainMorphology: {
        baseFloorY: -36.0,
        ceilingSpanM: 24.0,
        hillAmplitudeM: 4.5,
        terraceStepHeightM: 1.5,
        riverChannelWidthM: 5.2,
        riverDepthM: 1.8,
      },
    },
    sandboxRegistry
  );
  const sA = stratum2.sampleSubterraneanHeightAndMoisture(24.0, -18.0, 'seed-v18');
  const sB = stratum2.sampleSubterraneanHeightAndMoisture(24.0, -18.0, 'seed-v18');
  check(sA.heightY === sB.heightY && sA.moisture === sB.moisture && sA.headroomM >= 8.0, 'Subterranean determinism failed');

  // 3. LabyrinthInhabitedStructureBase (-2.4m foundation skirt + journal anchor)
  const safehouse = createLabyrinthInhabitedStructure(
    {
      id: 'v18_contract_hunter_safehouse',
      name: '魔物料理猎人石木安全屋',
      structureArchetype: LABYRINTH_INHABITED_STRUCTURE_TYPES.MONSTER_CHEF_HUNTER_SAFEHOUSE,
      foundationSkirtDepthM: 2.4,
      footprintWidthM: 7.4,
      footprintDepthM: 6.4,
      linkedSagaNodeId: 'v18_contract_saga_node_1',
    },
    sandboxRegistry
  );
  const fp = safehouse.getStructureFootprintAndJournalAnchor({ x: 30, y: -34.5, z: -20, rotationY: 0.5 });
  check(
    fp.foundationSkirtDepthM >= 2.4 &&
      fp.foundationBottomLocalY <= -2.4 &&
      fp.isEnterableInterior === true &&
      fp.primaryJournalAnchor !== null,
    'Labyrinth structure footprint or -2.4m skirt contract failed'
  );

  // 4. MonsterCulinaryIngredientAndDishBase
  const armorStirFry = createMonsterCulinaryEntry(
    {
      id: 'v18_contract_dish_armor_stirfry',
      name: '铁锅蒜香爆炒活动铠甲贝肉',
      sourceMonsterIds: ['v18_contract_living_armor'],
      prepRequirements: [
        { stepId: 'pry_armor_plate', method: 'deshell', labelZh: '撬甲剔除苦胆囊', checkSkill: '巧手', checkDc: 12 },
      ],
      cookwareAndHeatSpec: { cookwareType: 'living_armor_wok', heatLevel: 'roaring_sear' },
      companionTastingHooks: {
        comp_dwarf_chef: { rating: 'love', lineZh: '大火快炒锁住了贝柱汁水，配麦酒绝佳！', moraleDelta: 8, affinityDelta: 5 },
      },
    },
    sandboxRegistry
  );
  const cookRes = armorStirFry.evaluatePrepAndCookingOutcome(
    { pry_armor_plate: 17 },
    { cookwareType: 'living_armor_wok', heatLevel: 'roaring_sear', chefSkillBonus: 2 }
  );
  const tasteRes = armorStirFry.getCompanionTastingReaction('comp_dwarf_chef', cookRes.dishQuality);
  check(cookRes.safeToEat && cookRes.dishQuality === 'senshi_masterpiece_feast' && tasteRes.moraleDelta > 8, 'Monster culinary contract failed');

  // 5. IsekaiRelicAndGuildArtifactBase (Unidentified -> Appraised & F~SSS Guild Plate)
  const heroSatchel = createIsekaiRelicOrArtifact(
    {
      id: 'v18_contract_dimensional_satchel',
      name: '异界旅者四次元行军囊',
      artifactCategory: 'dimensional_satchel',
      requiredGuildPlateRank: 'B',
      appraisalDifficultyDc: 15,
      unidentifiedMask: { maskedNameZh: '缝线古怪的旧帆布挎包' },
      revealedTrueState: {
        trueNameZh: '异界勇者次元折叠行囊',
        alignmentAspect: 'isekai_hero_relic',
        dimensionalCarryBonusKg: 140,
        spatialSlotBonus: 24,
      },
    },
    sandboxRegistry
  );
  const maskedView = heroSatchel.inspectArtifactView(false);
  const appraiseRes = heroSatchel.attemptTrueEyeAppraisal({ arcanaRoll: 18 });
  const lowPlate = heroSatchel.canEquipWithGuildPlate('E', true);
  const highPlate = heroSatchel.canEquipWithGuildPlate('S', true);
  check(
    !maskedView.isAppraised &&
      appraiseRes.appraised &&
      appraiseRes.view.dimensionalCarryBonusKg === 140 &&
      !lowPlate.allowed &&
      highPlate.allowed,
    'Isekai relic appraisal or F~SSS guild plate check failed'
  );

  // 6. InterconnectedSagaThreadNodeBase
  const sagaNode = createInterconnectedSagaNode(
    {
      id: 'v18_contract_saga_node_1',
      name: '黄金乡水车磨坊的未寄家书',
      sagaArcId: 'saga_sunken_golden_belfry',
      echoPrerequisites: { requiredAppraisedRelicIds: ['v18_contract_dimensional_satchel'] },
      worldEchoMutations: {
        setFlags: { golden_mill_journal_read: true },
        rumorBroadcastZh: '迷宫第二层暗河畔发现了百年前黄金乡磨坊主的亲笔手记。',
        echoResonanceGain: 2,
      },
      clueCrossReferences: [
        { targetNodeId: 'saga_surface_granddaughter_baker', targetLocationZh: '晨星王都麦香坊', connectionSummaryZh: '家书收信人后裔仍在王都经营面包房' },
      ],
    },
    sandboxRegistry
  );
  const gateBefore = sagaNode.canTriggerSagaEcho({ appraisedRelics: [] });
  const gateAfter = sagaNode.canTriggerSagaEcho({ appraisedRelics: ['v18_contract_dimensional_satchel'] });
  const ripple = sagaNode.applyWorldEchoRipples({ appraisedRelics: ['v18_contract_dimensional_satchel'] });
  check(!gateBefore.eligible && gateAfter.eligible && ripple.worldFlags.golden_mill_journal_read === true, 'Saga echo contract failed');

  // 7. VolumetricWeatherCurtainProfileBase
  const sakuraWeather = createVolumetricWeatherProfile(
    {
      id: 'v18_contract_weather_sakura_snow_mix',
      name: '魔素极光孢子与春樱飘雪幕',
      weatherStateKey: 'spring_sakura_breeze',
      particleCurtainSpec: { morphology: VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SAKURA_PETALS, maxParticleCount: 2200 },
      surfaceNormalOverlaySpec: { snowAccumulationTopNormalFactor: 0.65, wetnessRippleFactor: 0.4 },
    },
    sandboxRegistry
  );
  const traj = sakuraWeather.sampleParticleTrajectoryOffset(3, 1.2);
  const topSurf = sakuraWeather.computeSurfaceTopNormalAccumulation(0.96, 1.0);
  const wallSurf = sakuraWeather.computeSurfaceTopNormalAccumulation(0.05, 1.0);
  check(
    traj.vy < 0 && topSurf.snowWeight > 0.5 && wallSurf.snowWeight === 0,
    'Volumetric weather trajectory or top-normal overlay contract failed'
  );

  return {
    valid: failures.length === 0,
    version: 'V18-R1-01',
    checkedClasses: 7,
    failures,
    registrySummary: sandboxRegistry.getSummaryCounts(),
  };
}

/* ============================================================================
 * V19 Default Polymorphic Registration Factories & Unified Registry Validator
 * ========================================================================== */

export function createArchitecturalMassingArchetype(config, registry = null) {
  const inst = new ArchitecturalMassingAndDecayBase(config);
  if (registry) registry.registerArchitecturalMassingArchetype(inst);
  return inst;
}

export function createNaturalFaunaArchetype(config, registry = null) {
  const inst = new NaturalFaunaSizeTierArchetypeBase(config);
  if (registry) registry.registerNaturalFaunaArchetype(inst);
  return inst;
}

export function createTameablePetArchetype(config, registry = null) {
  const inst = new TameablePetArchetypeBase(config);
  if (registry) registry.registerTameablePetArchetype(inst);
  return inst;
}

export function createLeasablePremisesArchetype(config, registry = null) {
  const inst = new LeasablePremisesArchetypeBase(config);
  if (registry) registry.registerLeasablePremisesArchetype(inst);
  return inst;
}

export function createPlaceableInteriorFurnishing(config, registry = null) {
  const inst = new PlaceableInteriorFurnishingBase(config);
  if (registry) registry.registerPlaceableInteriorFurnishing(inst);
  return inst;
}

export function createHiredNpcStaffContract(config, registry = null) {
  const inst = new HiredNpcStaffContractBase(config);
  if (registry) registry.registerHiredNpcStaffContract(inst);
  return inst;
}

export function createSeafaringVesselArchetype(config, registry = null) {
  const inst = new SeafaringVesselArchetypeBase(config);
  if (registry) registry.registerSeafaringVesselArchetype(inst);
  return inst;
}

export function createOffshoreIslandOrSeaEncounter(config, registry = null) {
  const inst = new OffshoreIslandAndSeaEncounterBase(config);
  if (registry) registry.registerOffshoreIslandOrSeaEncounter(inst);
  return inst;
}

export function createSubterraneanSparseEnclave(config, registry = null) {
  const inst = new SubterraneanSparseEnclaveBase(config);
  if (registry) registry.registerSubterraneanSparseEnclave(inst);
  return inst;
}

export function registerV19ContentBundle(bundle = {}, registry = GLOBAL_CONTENT_REGISTRY) {
  const target = registry || GLOBAL_CONTENT_REGISTRY;
  for (const item of bundle.architecturalMassingArchetypes || []) target.registerArchitecturalMassingArchetype(item);
  for (const item of bundle.naturalFaunaArchetypes || []) target.registerNaturalFaunaArchetype(item);
  for (const item of bundle.tameablePetArchetypes || []) target.registerTameablePetArchetype(item);
  for (const item of bundle.leasablePremisesArchetypes || []) target.registerLeasablePremisesArchetype(item);
  for (const item of bundle.interiorFurnishings || []) target.registerPlaceableInteriorFurnishing(item);
  for (const item of bundle.hiredNpcStaffContracts || []) target.registerHiredNpcStaffContract(item);
  for (const item of bundle.seafaringVessels || []) target.registerSeafaringVesselArchetype(item);
  for (const item of bundle.offshoreIslandsAndSeaEncounters || []) target.registerOffshoreIslandOrSeaEncounter(item);
  for (const item of bundle.subterraneanSparseEnclaves || []) target.registerSubterraneanSparseEnclave(item);
  return target.getSummaryCounts();
}

/**
 * Self-verifies all 8 V19 polymorphic base classes (+ OffshoreIslandAndSeaEncounterBase)
 * and their architectural, ecological, hidden-affinity, economic, nautical, and sparse subterranean invariants.
 */
export function validateV19PolymorphicRegistry(options = {}) {
  const sandboxRegistry = options.registerIntoGlobal ? GLOBAL_CONTENT_REGISTRY : new WorldContentRegistry();
  const failures = [];
  const check = (cond, msg) => {
    if (!cond) failures.push(msg);
  };

  // 1. ArchitecturalMassingAndDecayBase: all 6 composite topologies & 4 decay grades + diegetic anchors
  for (const topo of ARCHITECTURAL_MASSING_TOPOLOGY_LIST) {
    const bld = createArchitecturalMassingArchetype(
      {
        id: 'v19_contract_massing_' + topo,
        name: '复合体量建筑测试-' + topo,
        massingTopology: topo,
      },
      sandboxRegistry
    );
    const mass = bld.computeMassingSubVolumes(42);
    check(
      mass.isMatchboxSingleBox === false && mass.subVolumeCount >= 2 && mass.footprintAreaM2 > 15,
      'Massing sub-volume decomposition failed for ' + topo
    );
    const shantyMod = bld.resolveDecaySurfaceModifiers('ramshackle_shanty', 11);
    const ruinMod = bld.resolveDecaySurfaceModifiers('battle_scarred_ruin', 11);
    const commonMod = bld.resolveDecaySurfaceModifiers('weathered_commoner', 11);
    const nobleMod = bld.resolveDecaySurfaceModifiers('prosperous_dressed_stone', 11);
    check(
      shantyMod.missingRoofTileRate > commonMod.missingRoofTileRate &&
        commonMod.missingRoofTileRate > nobleMod.missingRoofTileRate &&
        ruinMod.charredBeamAndScorchRate > 0.4 &&
        nobleMod.dressedAshlarPolishRate > 0.8 &&
        shantyMod.structuralTiltDeg > 1.5,
      '4-grade decay surface modifier gradient failed for ' + topo
    );
    const anchors = bld.getDiegeticInteractionAnchors({ x: 100, y: 8, z: -40, rotationY: 0.5 });
    const anchorTypes = new Set(anchors.map((a) => a.anchorType));
    check(
      anchorTypes.has('counter') &&
        anchorTypes.has('smithing_anvil') &&
        anchorTypes.has('lease_signboard') &&
        anchorTypes.has('bed_rest'),
      'Missing required diegetic interaction anchors on ArchitecturalMassingAndDecayBase'
    );
  }

  // 2. NaturalFaunaSizeTierArchetypeBase: 5 size tiers + plain naming + Boids + whale waterspout
  const faunaSamples = [
    { id: 'v19_fauna_sparrow', name: '麻雀', sizeTier: 'tiny_critter', bodySizeM: 0.20, habitatMedium: 'arboreal_avian' },
    { id: 'v19_fauna_hare', name: '灰野兔', sizeTier: 'small_fauna', bodySizeM: 0.52, habitatMedium: 'terrestrial' },
    { id: 'v19_fauna_grey_wolf', name: '灰狼', sizeTier: 'medium_herd_predator', bodySizeM: 1.32, dietType: 'predator' },
    { id: 'v19_fauna_brown_bear', name: '褐棕熊', sizeTier: 'large_beast', bodySizeM: 2.35, dietType: 'omnivore' },
    { id: 'v19_fauna_baleen_whale', name: '近海须鲸', sizeTier: 'colossal_megafauna', bodySizeM: 11.4, habitatMedium: 'marine_pelagic' },
  ];
  for (const sample of faunaSamples) {
    const fauna = createNaturalFaunaArchetype(sample, sandboxRegistry);
    const spec = NATURAL_FAUNA_SIZE_TIER_SPECS[sample.sizeTier];
    check(
      fauna.bodySizeM >= spec.minSizeM &&
        fauna.bodySizeM <= spec.maxSizeM &&
        fauna.validatePlainNamingContract().valid === true,
      'Fauna size envelope or plain naming failed for ' + sample.id
    );
  }
  check(
    validatePlainNaturalFaunaName('灭世混沌魔皇狼').valid === false,
    'Plain fauna naming validator failed to reject hyperbolic title'
  );
  const whale = sandboxRegistry.naturalFaunaArchetypes.get('v19_fauna_baleen_whale');
  const whaleSpout = whale.evaluateEcologicalBehaviorAt({ inOcean: true, elapsedSec: 1.5, distToThreatM: 80 });
  const hareFlee = sandboxRegistry.naturalFaunaArchetypes.get('v19_fauna_hare').computeBoidsSteeringVector(
    { x: 10, z: 10 },
    { vx: 0.5, vz: 0 },
    [{ x: 10.4, z: 10.2, vx: 0.5, vz: 0 }],
    { x: 9.0, z: 10.0 }
  );
  check(whaleSpout.spoutingActive === true && hareFlee.isFleeing === true, 'Fauna ecological cycle or Boids flee failed');

  // 3. TameablePetArchetypeBase: favorite bait + hidden affinity demeanor tags (0 numeric leak) + field & shop duties
  const shepherdDog = createTameablePetArchetype(
    {
      id: 'v19_pet_shepherd_hound',
      name: '短毛牧羊犬',
      sizeTier: 'medium_herd_predator',
      bodySizeM: 0.95,
      favoriteBaits: [{ itemId: 'roasted_marrow_bone', labelZh: '炭烤牛髓骨', latentBondShift: 28 }],
      dislikedBaitIds: ['bitter_slime_vinegar'],
      fieldSpecialtySpec: { specialtyType: 'truffle_and_chest_sniff', detectionRadiusM: 16 },
    },
    sandboxRegistry
  );
  const waryView = shepherdDog.resolveVisibleDemeanor(8);
  const feed1 = shepherdDog.evaluateFeedingInteraction('roasted_marrow_bone', 32);
  const feed2 = shepherdDog.evaluateFeedingInteraction('roasted_marrow_bone', 65);
  const sniffRes = shepherdDog.evaluateFieldUtilityCheck({ demeanorTag: feed2.demeanorTag, targetDistM: 9.5 });
  const shopGuardRes = shepherdDog.evaluatePremisesHousekeepingEffect({ demeanorTag: feed2.demeanorTag, hasPetBed: true });
  check(
    waryView.demeanorTag === 'wary_sniff' &&
      waryView.exposesRawAffinityNumber === false &&
      !('score' in waryView) &&
      feed1.demeanorTag === 'loyal_trot' &&
      feed2.demeanorTag === 'belly_roll_trust' &&
      sniffRes.triggered === true &&
      shopGuardRes.activeOnPremises === true &&
      shopGuardRes.customerFootfallMultiplier > 1.1,
    'TameablePetArchetypeBase hidden affinity demeanor or utility contract failed'
  );

  // 4. LeasablePremisesArchetypeBase & 5. PlaceableInteriorFurnishingBase & 6. HiredNpcStaffContractBase
  const generalShop = createLeasablePremisesArchetype(
    {
      id: 'v19_premises_riverside_shop',
      name: '桥头青石杂货铺',
      premisesCategory: 'street_general_shop',
      weeklyRentGp: 48,
      securityDepositGp: 96,
      interiorGridSpec: { gridW: 12, gridD: 10, ceilingH: 3.4, cellSizeM: 0.75 },
    },
    sandboxRegistry
  );
  const counterFurn = createPlaceableInteriorFurnishing(
    {
      id: 'v19_furn_oak_counter',
      name: '橡木算盘掌柜台',
      functionalSlotType: 'counter',
      footprintW: 3,
      footprintD: 1,
    },
    sandboxRegistry
  );
  const shelfFurn = createPlaceableInteriorFurnishing(
    {
      id: 'v19_furn_herb_shelf',
      name: '多格百货陈列架',
      functionalSlotType: 'display_shelf',
      footprintW: 2,
      footprintD: 1,
    },
    sandboxRegistry
  );
  const lampFurn = createPlaceableInteriorFurnishing(
    {
      id: 'v19_furn_brass_chandelier',
      name: '黄铜暖光烛台',
      functionalSlotType: 'lighting',
      footprintW: 1,
      footprintD: 1,
    },
    sandboxRegistry
  );
  const rotBox = counterFurn.getRotatedFootprintBox(2, 3, 90);
  const placeOk = counterFurn.canPlaceInPremisesGrid(generalShop.interiorGridSpec, 2, 3, 0, new Set());
  const placeOverlap = shelfFurn.canPlaceInPremisesGrid(generalShop.interiorGridSpec, 3, 3, 0, new Set(['3,3']));
  check(
    rotBox.spanW === 1 && rotBox.spanD === 3 && placeOk.allowed === true && placeOverlap.allowed === false,
    'PlaceableInteriorFurnishingBase 90-deg rotation or grid collision failed'
  );

  const hiredClerk = createHiredNpcStaffContract(
    {
      id: 'v19_staff_neighbor_shopkeeper',
      name: '老账房温德尔',
      staffRole: 'shopkeeper',
      baseDailyWageGp: 10,
      baseHiringDepositGp: 30,
    },
    sandboxRegistry
  );
  const friendlyOffer = hiredClerk.evaluateHiddenAffinityContractOffer({ hiddenAffinityScore: 72, sharedNeighborhoodDeeds: 1 });
  const dutyNoon = hiredClerk.getStaffDutyStateAtHour(10, 1);
  const shopOps = generalShop.computeOperatingCapacityAndFootfall(
    [counterFurn, shelfFurn, lampFurn],
    [hiredClerk],
    { petFootfallMultiplier: shopGuardRes.customerFootfallMultiplier }
  );
  const signState = generalShop.resolveSignboardWorldState(
    { x: 40, y: 6, z: -25, rotationY: 0 },
    { isLeased: true, customShopNameZh: '星火百货行' }
  );
  check(
    generalShop.leaseEconomySpec.weeklyRentGp >= 18 &&
      generalShop.leaseEconomySpec.weeklyRentGp <= 160 &&
      hiredClerk.baseDailyWageGp >= 3 &&
      hiredClerk.baseDailyWageGp <= 18 &&
      friendlyOffer.depositWaived === true &&
      friendlyOffer.effectiveDailyWageGp < hiredClerk.baseDailyWageGp &&
      friendlyOffer.exposesRawAffinityNumber === false &&
      dutyNoon.onDuty === true &&
      shopOps.canOperateCommercial === true &&
      shopOps.dailyCustomerFootfall > 10 &&
      signState.displayPlaqueZh === '星火百货行',
    'LeasablePremises / HiredNpcStaffContract economy, signboard, or hidden-affinity waiver contract failed'
  );

  // 7. SeafaringVesselArchetypeBase & OffshoreIslandAndSeaEncounterBase
  const lateenSloop = createSeafaringVesselArchetype(
    {
      id: 'v19_vessel_coastal_lateen_sloop',
      name: '海燕级单桅三角帆轻船',
      propulsionRigType: 'single_mast_lateen',
      draftDepthM: 1.35,
      hullLengthM: 12.4,
      baseCruiseSpeedMps: 6.8,
    },
    sandboxRegistry
  );
  const squareBrig = createSeafaringVesselArchetype(
    {
      id: 'v19_vessel_twin_mast_brig',
      name: '晨星级双桅横帆远洋船',
      propulsionRigType: 'twin_mast_square_brig',
      draftDepthM: 2.65,
      hullLengthM: 21.0,
      baseCruiseSpeedMps: 7.4,
    },
    sandboxRegistry
  );
  const reefIsland = createOffshoreIslandOrSeaEncounter(
    {
      id: 'v19_island_shallow_coral_cove',
      name: '白鸥浅礁淡水湾',
      siteKind: 'offshore_island',
      minOffshoreDistanceM: 320,
      anchorageDepthM: 1.75,
    },
    sandboxRegistry
  );
  const brigTailwind = squareBrig.evaluateWindSailPolarMultiplier(0.0, 0.95);
  const brigHeadwind = squareBrig.evaluateWindSailPolarMultiplier(Math.PI, 0.1);
  const lateenBeam = lateenSloop.evaluateWindSailPolarMultiplier(Math.PI * 0.5, 0.5);
  const sloopAnchor = reefIsland.canVesselAnchorDirectly(lateenSloop);
  const brigAnchor = reefIsland.canVesselAnchorDirectly(squareBrig);
  const deckAnchors = lateenSloop.getDeckStationAnchors({ x: 0, y: 0, z: 0, rotationY: 0 });
  check(
    brigTailwind > 1.25 &&
      brigHeadwind < 0.25 &&
      lateenBeam > 1.15 &&
      sloopAnchor.directDockAllowed === true &&
      brigAnchor.directDockAllowed === false &&
      brigAnchor.requiresRowboatLanding === true &&
      deckAnchors.some((a) => a.role === 'pet_station'),
    'SeafaringVessel polar wind curve, draft anchorage check, or pet deck station failed'
  );

  // 8. SubterraneanSparseEnclaveBase: >= 260m spacing, <= 0.28x density ratio, 4 factions, wharf/mine-rail siting
  const wharfEnclave = createSubterraneanSparseEnclave(
    {
      id: 'v19_under_enclave_myconid_wharf',
      name: '暗河微光蕈人渡口',
      subterraneanFactionId: 'sporelight_myconid_commune',
      minEnclaveSpacingM: 280,
      coverageDensityRatioVsSurface: 0.21,
      causalInfrastructureType: 'underground_river_wharf',
    },
    sandboxRegistry
  );
  const tooCloseCheck = wharfEnclave.evaluateSubterraneanEnclaveSiting(
    {
      x: 120,
      z: 80,
      stratumIndex: 2,
      nearUndergroundRiver: true,
      proposedBuildingFootprintM2: 85,
      surfaceReferenceCoverage: 0.42,
    },
    [{ x: 0, z: 0, minEnclaveSpacingM: 260 }]
  );
  const validSparseCheck = wharfEnclave.evaluateSubterraneanEnclaveSiting(
    {
      x: 310,
      z: 90,
      stratumIndex: 2,
      nearUndergroundRiver: true,
      proposedBuildingFootprintM2: 85,
      surfaceReferenceCoverage: 0.42,
    },
    [{ x: 0, z: 0, minEnclaveSpacingM: 260 }]
  );
  const enclaveStations = wharfEnclave.getEnclaveTradeAndRestAnchors({ x: 310, y: -38, z: 90, rotationY: 0 });
  check(
    wharfEnclave.minEnclaveSpacingM >= 260 &&
      wharfEnclave.coverageDensityRatioVsSurface <= 0.28 &&
      tooCloseCheck.valid === false &&
      validSparseCheck.valid === true &&
      enclaveStations.length >= 3,
    'SubterraneanSparseEnclaveBase >=260m spacing or <=0.28x density sparsity contract failed'
  );

  return {
    valid: failures.length === 0,
    version: 'V19-R1-01',
    checkedBaseClasses: 8,
    companionEncounterBaseChecked: true,
    failures,
    registrySummary: sandboxRegistry.getSummaryCounts(),
  };
}

export default GLOBAL_CONTENT_REGISTRY;
