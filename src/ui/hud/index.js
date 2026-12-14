/**
 * @file src/ui/hud/index.js
 * Public barrel export for modular WP-04-03 HUD views, mode controller,
 * layout budget metrics, and 140-garment wardrobe atlas catalog adapter.
 */

export {
  CANONICAL_VIEWPORT_PRESETS,
  HUD_COVERAGE_BUDGETS,
  LIVE_HUD_BUDGETS,
  EXPLORATION_AND_COMBAT_BAR_HOOKS,
  computeRectanglesUnionAreaPx2,
  computePairwiseOverlaps,
  buildCanonicalWidgetRects,
  computeHudModeLayoutMetrics,
  computeCreatorWizardLayoutMetrics,
} from './HudLayoutMetrics.js';

export {
  HUD_MODES,
  HUD_MODE_VISIBILITY_RULES,
  HUD_SEMANTIC_ACTIONS,
  normalizeHudMode,
  HudModeController,
  dispatchSemanticHudAction,
  createHudInputContext,
} from './HudModeController.js';

export {
  STANDARD_TITLE_MENU_ITEMS,
  resolveTitleMenuState,
  renderStandardTitleMenuHtml,
  getTitleMenuStylesCss,
} from './TitleMenuView.js';

export {
  CREATOR_STEPS_4,
  DIFFICULTY_OPTIONS_4,
  syncCampaignDraftFromCreatorState,
  buildCanonicalCreatorSubmission,
  renderCreatorWizardHtml,
  getCreatorWizardStylesCss,
} from './CreatorWizardView.js';

export {
  extractCanonicalGarmentId,
  resolveGarmentAtlasKey,
  buildGarmentDisplayCardModel,
  renderGarmentAtlasThumbnailHtml,
  auditAll140WardrobeAtlasMappings,
  getWardrobeGridStylesCss,
} from './WardrobeCatalogAdapter.js';
