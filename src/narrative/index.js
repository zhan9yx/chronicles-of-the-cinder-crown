/**
 * @file src/narrative/index.js
 * Public barrel for narrative choice verification, emergent quests/sagas, books/rumors/bounties,
 * and living world epilogues.
 */

export * from './NarrativeChoiceVerifier.js';
export {
  COMPANION_PERSONAL_QUEST_CATALOG,
  DeductionBoard,
  EXHIBITS,
  FACTIONS,
  GORGE_LANDMARKS,
  INTERCONNECTED_SAGA_BY_ID,
  INTERCONNECTED_SAGA_THREADS,
  InterconnectedWorldSagaEngine,
  MACRO_CONSPIRACIES,
  NarrativeDirector,
  RECRUITABLE_COMPANIONS,
  SIDE_QUESTS,
  SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES,
  V19_EMERGENT_COMMISSIONS_BY_ID,
  V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS,
  V19_QUALITATIVE_BOND_BANDS,
  V19_QUALITATIVE_BOND_ORDER,
  evaluateQualitativeBondBand,
  evaluateV19EmergentCommissionsForContext,
  formatBG3CheckOption,
  getAllSagaTapestrySummary,
  getNextUnresolvedClueBreadcrumb,
} from './EmergentQuestsAndLore.js';
export {
  BOOK_CATEGORIES,
  BOUNTY_CONTRACTS,
  BOUNTY_CONTRACT_BY_ID,
  BOUNTY_TROPHY_ITEMS,
  LORE_BOOKS_AND_LETTERS,
  LORE_BOOK_BY_ID,
  LoreAndBountyManager,
  PRISON_WANTED_BOUNTIES_12,
  TAVERN_RUMORS_BY_REGION,
  V19_ARTISAN_CRAFT_MANUALS_12,
  V19_FIELD_SOURCING_TAVERN_RUMORS_12,
} from './BooksRumorsAndBounties.js';
export {
  BANTER_TRIGGERS,
  BanterDirector,
  COMPANION_BANTERS,
  COMPANION_DISPLAY_NAMES,
  CROWN_FATE_BRANCHES,
  CROWN_FINALE_CHOICES,
  EPILOGUE_CREST_SVGS,
  EndingChronicleBuilder,
  LivingWorldDirector,
  V19_LIVING_WORLD_FOOTPRINT_ECHOES,
  V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES,
  WILDERNESS_ITEMS,
  WILDERNESS_PROP_KINDS,
  WILDERNESS_VIGNETTES,
  buildCampaignEpilogue,
  evaluateV19LivingWorldEchoes,
  evaluateV19MortalVocationArchetypes,
} from './LivingWorldAndEndings.js';
