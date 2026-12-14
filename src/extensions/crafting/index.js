/**
 * @file src/extensions/crafting/index.js
 * Public entry point for the Tier-1 Crafting, Mining, Metallurgy & Alchemy feature module.
 */

export {
  ANVIL_FORGING_RECIPES_CATALOG,
  ANVIL_RECIPES_BY_ID,
  CraftingStationTransactionService,
  createCraftingStationTransactionService,
} from './CraftingStationTransactionService.js';

export {
  CRAFTING_FEATURE_ID,
  CRAFTING_COMMAND_TYPES,
  CRAFTING_FEATURE_MANIFEST,
  CraftingAndMiningFeature,
  createFeature,
} from './CraftingAndMiningFeature.js';

export { default } from './CraftingAndMiningFeature.js';
