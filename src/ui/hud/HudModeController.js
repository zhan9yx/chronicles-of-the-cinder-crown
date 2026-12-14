/**
 * @file src/ui/hud/HudModeController.js
 * Mutually exclusive HUD mode state machine and InputRouter-driven semantic action
 * dispatcher for DiegeticHudController (WP-04-03).
 *
 * Supported mutually exclusive HUD modes:
 *   'title' | 'creator' | 'exploration' | 'combat' | 'dialogue' |
 *   'mounted' | 'maritime' | 'dungeon' | 'bardic'
 *
 * Hygiene: Zero Unicode emoji, zero spaced middle-dots, opaque brass and charcoal surfaces without GPU glass filters.
 */

export const HUD_MODES = Object.freeze([
  'title',
  'creator',
  'exploration',
  'combat',
  'dialogue',
  'mounted',
  'maritime',
  'dungeon',
  'bardic',
]);

const MODE_ALIAS_MAP = Object.freeze({
  title: 'title',
  title_screen: 'title',
  creator: 'creator',
  character_creation: 'creator',
  wizard: 'creator',
  explore: 'exploration',
  exploration: 'exploration',
  open_world: 'exploration',
  combat: 'combat',
  tactical_combat: 'combat',
  dialogue: 'dialogue',
  conversation: 'dialogue',
  cinematic_dialogue: 'dialogue',
  mounted: 'mounted',
  mount: 'mounted',
  flying: 'mounted',
  maritime: 'maritime',
  ship: 'maritime',
  seafaring: 'maritime',
  sailing: 'maritime',
  dungeon: 'dungeon',
  labyrinth: 'dungeon',
  subterranean: 'dungeon',
  bardic: 'bardic',
  instrument: 'bardic',
  music: 'bardic',
});

const ALL_MANAGED_HUD_HOOKS = Object.freeze([
  'titleScreen',
  'characterCreationWizardModal',
  'cinematicDialogue',
  'partyRail',
  'partyStatusStrip',
  'seasonWeatherCapsule',
  'weatherForecastFloater',
  'labyrinthStratumBanner',
  'labyrinthOverlayHud',
  'cornerCompass',
  'hudRealmCrest',
  'initRibbon',
  'targetPlaque',
  'proximityContextBar',
  'tacticalSituationBadgeStrip',
  'actionDeck',
  'combatTicker',
  'mountFlightHud',
  'regionalEcologyBriefingBar',
  'maritimeNavigationHud',
  'bardicPerformanceHud',
]);

const MODAL_OVERLAY_HUD_HOOKS = Object.freeze([
  'codexModal',
  'epilogueModal',
  'wave8RosterCodexModal',
  'guildBoardModal',
  'cookingModal',
  'regionalTradeModal',
  'labyrinthPortalModal',
  'mountStableModal',
  'homesteadModal',
  'encounterModal',
  'characterCreationWizardModal',
  'boutiqueAndDyeModal',
  'v19FacilityModal',
]);

export const HUD_MODE_VISIBILITY_RULES = Object.freeze({
  title: Object.freeze({
    visibleHooks: Object.freeze(['titleScreen']),
    optionalHooks: Object.freeze(['settingsPopover']),
    actionDeckVariant: 'hidden',
    legacyStateMode: 'title',
    uiLayerClasses: Object.freeze(['mode-title']),
  }),
  creator: Object.freeze({
    visibleHooks: Object.freeze(['characterCreationWizardModal']),
    optionalHooks: Object.freeze([]),
    actionDeckVariant: 'hidden',
    legacyStateMode: 'creator',
    uiLayerClasses: Object.freeze(['mode-creator']),
  }),
  dialogue: Object.freeze({
    visibleHooks: Object.freeze(['cinematicDialogue']),
    optionalHooks: Object.freeze(['d20Stage']),
    actionDeckVariant: 'hidden',
    legacyStateMode: 'dialogue',
    uiLayerClasses: Object.freeze(['mode-dialogue']),
  }),
  exploration: Object.freeze({
    visibleHooks: Object.freeze([
      'partyRail',
      'partyStatusStrip',
      'seasonWeatherCapsule',
      'cornerCompass',
      'hudRealmCrest',
      'actionDeck',
      'combatTicker',
    ]),
    optionalHooks: Object.freeze([
      'proximityContextBar',
      'targetPlaque',
      'weatherForecastFloater',
      'factionPatrolAlertStrip',
      'sagaEchoToast',
    ]),
    actionDeckVariant: 'explore_compact',
    legacyStateMode: 'explore',
    uiLayerClasses: Object.freeze(['mode-explore', 'mode-exploration']),
  }),
  combat: Object.freeze({
    visibleHooks: Object.freeze([
      'initRibbon',
      'partyRail',
      'cornerCompass',
      'hudRealmCrest',
      'actionDeck',
      'combatTicker',
    ]),
    optionalHooks: Object.freeze([
      'targetPlaque',
      'tacticalSituationBadgeStrip',
      'reactionPrompt',
    ]),
    actionDeckVariant: 'combat_expanded',
    legacyStateMode: 'combat',
    uiLayerClasses: Object.freeze(['mode-combat']),
  }),
  mounted: Object.freeze({
    visibleHooks: Object.freeze([
      'partyRail',
      'seasonWeatherCapsule',
      'cornerCompass',
      'mountFlightHud',
      'actionDeck',
    ]),
    optionalHooks: Object.freeze(['proximityContextBar', 'targetPlaque']),
    actionDeckVariant: 'explore_compact',
    legacyStateMode: 'mounted',
    uiLayerClasses: Object.freeze(['mode-explore', 'mode-mounted']),
  }),
  maritime: Object.freeze({
    visibleHooks: Object.freeze([
      'partyRail',
      'seasonWeatherCapsule',
      'cornerCompass',
      'maritimeNavigationHud',
    ]),
    optionalHooks: Object.freeze(['proximityContextBar', 'targetPlaque']),
    actionDeckVariant: 'hidden',
    legacyStateMode: 'maritime',
    uiLayerClasses: Object.freeze(['mode-maritime']),
  }),
  dungeon: Object.freeze({
    visibleHooks: Object.freeze([
      'partyRail',
      'labyrinthStratumBanner',
      'cornerCompass',
      'actionDeck',
      'combatTicker',
    ]),
    optionalHooks: Object.freeze([
      'labyrinthOverlayHud',
      'proximityContextBar',
      'targetPlaque',
      'sagaEchoToast',
    ]),
    actionDeckVariant: 'explore_compact',
    legacyStateMode: 'dungeon',
    uiLayerClasses: Object.freeze(['mode-explore', 'mode-dungeon', 'has-v18-stratum-banner']),
  }),
  bardic: Object.freeze({
    visibleHooks: Object.freeze([
      'partyRail',
      'bardicPerformanceHud',
    ]),
    optionalHooks: Object.freeze([]),
    actionDeckVariant: 'hidden',
    legacyStateMode: 'bardic',
    uiLayerClasses: Object.freeze(['mode-bardic']),
  }),
});

const ALL_MODE_LAYER_CLASSES = Object.freeze([
  'mode-title',
  'mode-creator',
  'mode-explore',
  'mode-exploration',
  'mode-combat',
  'mode-dialogue',
  'mode-mounted',
  'mode-maritime',
  'mode-dungeon',
  'mode-bardic',
]);

export function normalizeHudMode(rawMode, fallback = 'exploration') {
  if (typeof rawMode !== 'string') return fallback;
  const key = rawMode.trim().toLowerCase();
  return MODE_ALIAS_MAP[key] || fallback;
}

/**
 * Coordinates mutually exclusive HUD mode transitions and synchronizes DOM hook visibility.
 */
export class HudModeController {
  constructor(options = {}) {
    this._hud = options.hud || null;
    this._currentMode = normalizeHudMode(options.initialMode || 'title', 'title');
    this._previousMode = null;
    this._modalOverlayOpen = false;
    this._listeners = new Set();
  }

  get currentMode() {
    return this._currentMode;
  }

  get previousMode() {
    return this._previousMode;
  }

  onModeChange(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('HudModeController.onModeChange expects a function');
    }
    this._listeners.add(listener);
    return () => {
      this._listeners.delete(listener);
    };
  }

  isHookPermittedInMode(hookId, mode = this._currentMode) {
    const norm = normalizeHudMode(mode, this._currentMode);
    const rule = HUD_MODE_VISIBILITY_RULES[norm];
    if (!rule) return false;
    return rule.visibleHooks.includes(hookId) || rule.optionalHooks.includes(hookId);
  }

  setMode(nextMode, options = {}) {
    const resolved = normalizeHudMode(nextMode, this._currentMode);
    const prev = this._currentMode;
    this._previousMode = prev;
    this._currentMode = resolved;

    const els = options.els || this._hud?.els || null;
    if (els) {
      this.applyToDom(els, options);
    }

    if (this._hud?.state) {
      const rule = HUD_MODE_VISIBILITY_RULES[resolved];
      this._hud.state.hudMode = resolved;
      this._hud.state.mode = rule.legacyStateMode;
    }

    if (prev !== resolved || options.forceNotify) {
      for (const listener of this._listeners) {
        listener(resolved, prev);
      }
    }

    return resolved;
  }

  isAnyModalOverlayOpen(els = this._hud?.els || null, options = {}) {
    if (typeof options.modalOpen === 'boolean') return options.modalOpen;
    if (this._modalOverlayOpen) return true;
    if (this._hud?.state) {
      if (
        this._hud.state.codexOpen ||
        this._hud.state.wave8ModalOpen ||
        this._hud.state.epilogueOpen ||
        this._hud.state.boutiqueModalOpen ||
        this._hud.state.ccWizardOpen
      ) {
        return true;
      }
    }
    if (els && typeof els === 'object') {
      for (const hookId of MODAL_OVERLAY_HUD_HOOKS) {
        const el = els[hookId];
        if (el?.classList && !el.classList.contains('is-hidden')) {
          return true;
        }
      }
    }
    return false;
  }

  setModalOverlayOpen(isOpen, options = {}) {
    this._modalOverlayOpen = Boolean(isOpen);
    const els = options.els || this._hud?.els || null;
    if (els) {
      this.syncModalVisibility(els, { ...options, modalOpen: this._modalOverlayOpen });
    }
    return this._modalOverlayOpen;
  }

  syncModalVisibility(els = this._hud?.els || null, options = {}) {
    if (!els || typeof els !== 'object') return false;
    const modalOpen = this.isAnyModalOverlayOpen(els, options);
    const allowRealmCrest =
      !modalOpen && (this._currentMode === 'exploration' || this._currentMode === 'combat');
    if (els.hudRealmCrest?.classList) {
      els.hudRealmCrest.classList.toggle('is-hidden', !allowRealmCrest);
    }
    return modalOpen;
  }

  applyToDom(els, options = {}) {
    if (!els || typeof els !== 'object') return;
    const rule = HUD_MODE_VISIBILITY_RULES[this._currentMode];
    if (!rule) return;

    const uiLayer = els.uiLayer;
    if (uiLayer?.classList) {
      for (const cls of ALL_MODE_LAYER_CLASSES) {
        uiLayer.classList.remove(cls);
      }
      for (const cls of rule.uiLayerClasses) {
        uiLayer.classList.add(cls);
      }
      uiLayer.setAttribute?.('data-hud-mode', this._currentMode);
    }

    const visibleSet = new Set(rule.visibleHooks);
    const optionalSet = new Set(rule.optionalHooks);

    for (const hookId of ALL_MANAGED_HUD_HOOKS) {
      const el = els[hookId];
      if (!el?.classList) continue;

      if (visibleSet.has(hookId)) {
        el.classList.remove('is-hidden');
      } else if (optionalSet.has(hookId)) {
        if (!options.preserveOptionalHooks) {
          // Keep current explicit state of optional hooks unless forced closed
          if (options.hideOptionalHooks === true) {
            el.classList.add('is-hidden');
          }
        }
      } else {
        el.classList.add('is-hidden');
      }
    }

    // Configure ActionDeck variant cleanly
    if (els.actionDeck?.classList) {
      if (rule.actionDeckVariant === 'hidden') {
        els.actionDeck.classList.add('is-hidden');
      } else if (rule.actionDeckVariant === 'combat_expanded') {
        els.actionDeck.classList.remove('is-hidden', 'is-explore-compact');
        els.actionDeck.classList.add('is-combat-expanded');
      } else {
        els.actionDeck.classList.remove('is-hidden', 'is-combat-expanded');
        els.actionDeck.classList.add('is-explore-compact');
      }
    }

    // Keep external live minimap synchronized when present in document
    const minimapEl =
      this._hud?.rootEl?.querySelector?.('.crpg-live-minimap') ||
      els.uiLayer?.parentElement?.querySelector?.('.crpg-live-minimap') ||
      null;
    if (minimapEl?.classList) {
      const hideMinimap =
        this._currentMode === 'title' ||
        this._currentMode === 'creator' ||
        this._currentMode === 'dialogue' ||
        this._currentMode === 'bardic';
      minimapEl.classList.toggle('is-hidden', hideMinimap);
    }

    // Ensure Dual-Realm Crest hides cleanly in TITLE / DIALOGUE / MODAL / non-explore-combat states
    this.syncModalVisibility(els, options);
  }
}

export const HUD_SEMANTIC_ACTIONS = Object.freeze({
  ESCAPE: 'ui.escape',
  TOGGLE_TELEMETRY: 'ui.telemetry',
  TOGGLE_MAP: 'ui.map',
  TOGGLE_JOURNAL: 'ui.journal',
  TOGGLE_INVENTORY: 'ui.inventory',
  TOGGLE_WARDROBE: 'ui.wardrobe',
  TOGGLE_BARDIC: 'ui.bardic',
  TOGGLE_CHARACTER: 'ui.character',
  TOGGLE_COMBAT_LOG: 'ui.combat_log',
  TOGGLE_GUILD: 'ui.guild',
  TOGGLE_TRADE: 'ui.trade',
  TOGGLE_COOKING: 'ui.cooking',
  TOGGLE_LABYRINTH: 'ui.labyrinth',
  TOGGLE_HOMESTEAD: 'ui.homestead',
  TOGGLE_MOUNT: 'ui.mount',
  INTERACT_CONTEXTUAL: 'world.interact',
  SHORT_REST: 'camp.short_rest',
  END_TURN: 'combat.end_turn',
});

const ACTION_ALIAS_TO_CANONICAL = Object.freeze({
  escape: 'ui.escape',
  cancel: 'ui.escape',
  cancel_or_escape: 'ui.escape',
  'ui.escape': 'ui.escape',
  f3: 'ui.telemetry',
  toggle_telemetry: 'ui.telemetry',
  'ui.telemetry': 'ui.telemetry',
  map: 'ui.map',
  toggle_map: 'ui.map',
  'ui.map': 'ui.map',
  journal: 'ui.journal',
  quests: 'ui.journal',
  toggle_journal: 'ui.journal',
  'ui.journal': 'ui.journal',
  inventory: 'ui.inventory',
  bag: 'ui.inventory',
  toggle_inventory: 'ui.inventory',
  'ui.inventory': 'ui.inventory',
  wardrobe: 'ui.wardrobe',
  toggle_wardrobe: 'ui.wardrobe',
  'ui.wardrobe': 'ui.wardrobe',
  bardic: 'ui.bardic',
  instrument: 'ui.bardic',
  toggle_bardic: 'ui.bardic',
  'ui.bardic': 'ui.bardic',
  character: 'ui.character',
  toggle_character: 'ui.character',
  'ui.character': 'ui.character',
  combat_log: 'ui.combat_log',
  toggle_combat_log: 'ui.combat_log',
  'ui.combat_log': 'ui.combat_log',
  guild: 'ui.guild',
  toggle_guild: 'ui.guild',
  'ui.guild': 'ui.guild',
  trade: 'ui.trade',
  toggle_trade: 'ui.trade',
  'ui.trade': 'ui.trade',
  cooking: 'ui.cooking',
  toggle_cooking: 'ui.cooking',
  'ui.cooking': 'ui.cooking',
  labyrinth: 'ui.labyrinth',
  toggle_labyrinth: 'ui.labyrinth',
  'ui.labyrinth': 'ui.labyrinth',
  homestead: 'ui.homestead',
  toggle_homestead: 'ui.homestead',
  'ui.homestead': 'ui.homestead',
  mount: 'ui.mount',
  toggle_mount: 'ui.mount',
  'ui.mount': 'ui.mount',
  interact: 'world.interact',
  interact_contextual: 'world.interact',
  'world.interact': 'world.interact',
  short_rest: 'camp.short_rest',
  'camp.short_rest': 'camp.short_rest',
  end_turn: 'combat.end_turn',
  'combat.end_turn': 'combat.end_turn',
});

function parseIndexedAction(rawId) {
  const clean = String(rawId || '').trim().toLowerCase();
  const hotbarMatch = clean.match(/^(?:hotbar[._]slot[._]|slot[._]|hotbar[._])([1-9])$/);
  if (hotbarMatch) {
    return { kind: 'hotbar_slot', index: Number(hotbarMatch[1]) - 1 };
  }
  const dlgMatch = clean.match(/^(?:dialogue[._]choice[._]|choice[._])([1-9])$/);
  if (dlgMatch) {
    return { kind: 'dialogue_choice', index: Number(dlgMatch[1]) - 1 };
  }
  if (/^[1-9]$/.test(clean)) {
    return { kind: 'numeric_digit', index: Number(clean) - 1 };
  }
  return null;
}

/**
 * Semantic HUD action dispatcher consumable directly by `InputRouter` / `InputContextStack`
 * without requiring global `window.addEventListener('keydown', ...)` hooks.
 */
export function dispatchSemanticHudAction(hud, actionOrId, payload = {}) {
  if (!hud || !actionOrId) return false;

  if (typeof actionOrId === 'object') {
    if (actionOrId.isComposing) return false;
    if (actionOrId.phase && actionOrId.phase !== 'pressed') return false;
    if (actionOrId.repeat && actionOrId.id !== 'ui.escape') return false;
  }

  const rawId = typeof actionOrId === 'string' ? actionOrId : actionOrId.id;
  if (typeof rawId !== 'string' || !rawId.trim()) return false;

  const activeMode = hud.getHudMode?.() || normalizeHudMode(hud.state?.mode, 'exploration');

  if (hud.state?.epilogueOpen) {
    const canonical = ACTION_ALIAS_TO_CANONICAL[rawId.trim().toLowerCase()];
    if (canonical === 'ui.escape') {
      hud.closeEpilogueTapestry?.();
      return true;
    }
    return false;
  }

  if (activeMode === 'creator') {
    const canonical = ACTION_ALIAS_TO_CANONICAL[rawId.trim().toLowerCase()];
    if (canonical === 'ui.escape') {
      hud.closeCharacterCreationWizard?.({ returnToTitle: true });
      return true;
    }
    return false;
  }

  if (activeMode === 'title') {
    const canonical = ACTION_ALIAS_TO_CANONICAL[rawId.trim().toLowerCase()];
    if (canonical === 'ui.escape') {
      if (hud.state?.settingsOpen) {
        hud.closeSettingsPopover?.();
        return true;
      }
      if (hud._hasEnteredWorldOnce) {
        hud.setTitleVisible?.(false);
        return true;
      }
    }
    return false;
  }

  const indexed = parseIndexedAction(rawId);
  if (activeMode === 'dialogue') {
    if (indexed && (indexed.kind === 'dialogue_choice' || indexed.kind === 'numeric_digit')) {
      const choice = hud.state?.dialogueChoices?.[indexed.index];
      if (choice && typeof hud.state?.dialogueOnChoice === 'function') {
        hud.state.dialogueOnChoice(choice, indexed.index);
        return true;
      }
    }
    return false;
  }

  if (indexed && (indexed.kind === 'hotbar_slot' || indexed.kind === 'numeric_digit')) {
    if (!hud.state?.codexOpen && !hud.state?.settingsOpen) {
      const ab = hud.state?.hotbarAbilities?.[indexed.index];
      if (ab && !ab.disabled) {
        hud._triggerHotbarAbility?.(ab, indexed.index);
        return true;
      }
    }
    return false;
  }

  const canonical = ACTION_ALIAS_TO_CANONICAL[rawId.trim().toLowerCase()] || rawId.trim();

  switch (canonical) {
    case 'ui.telemetry':
      hud._handleSettingsCommand?.('toggle_telemetry');
      return true;

    case 'ui.escape': {
      if (hud.v11Panels?.closeAllModals?.()) {
        hud.hideTooltip?.();
        return true;
      }
      if (hud.v10Panels?.closeAllModals?.()) {
        hud.hideTooltip?.();
        return true;
      }
      if (hud.state?.boutiqueModalOpen) {
        if (typeof hud.closePhysicalBoutiqueAndDyeBenchModal === 'function') {
          hud.closePhysicalBoutiqueAndDyeBenchModal();
        } else {
          hud.closePhysicalBoutiqueOrDyeModal?.();
        }
        return true;
      }
      if (hud.state?.settingsOpen) {
        hud.closeSettingsPopover?.();
        return true;
      }
      if (hud.state?.guildHallInspectOpen && hud.state?.guildHallInspectPinned) {
        hud.exitGuildHallInspectMode?.({ restoreCamera: true });
        return true;
      }
      if (hud.state?.codexOpen) {
        hud.closeCodex?.();
        return true;
      }
      if (hud.state?.armedAbilityId) {
        hud.hideTooltip?.();
        hud.state.armedAbilityId = null;
        hud.callbacks?.onCancelTargeting?.();
        if (hud.state.activeActor) {
          hud.renderActionDeck?.(hud.state.activeActor, hud.state.combatState);
        }
        return true;
      }
      hud.hideTooltip?.();
      hud.callbacks?.onCancelTargeting?.();
      hud.toggleSettingsPopover?.();
      return true;
    }

    case 'ui.map':
      hud.closeSettingsPopover?.();
      hud.toggleCodex?.('map');
      return true;

    case 'ui.journal':
      hud.closeSettingsPopover?.();
      hud.toggleCodex?.('deduction');
      return true;

    case 'ui.inventory':
      hud.closeSettingsPopover?.();
      if (hud.state) {
        hud.state.inventorySubTab = 'bag';
        hud.state.atPhysicalSmithyAnvil = false;
      }
      hud.toggleCodex?.('inventory');
      return true;

    case 'ui.wardrobe':
      hud.closeSettingsPopover?.();
      hud.togglePortableWardrobe?.();
      return true;

    case 'ui.bardic':
      hud.closeSettingsPopover?.();
      hud.togglePortableBardicInstrument?.();
      return true;

    case 'ui.character':
      hud.closeSettingsPopover?.();
      hud.toggleCodex?.('character');
      return true;

    case 'ui.combat_log':
      hud.toggleCombatLog?.();
      return true;

    case 'ui.guild':
      hud.closeSettingsPopover?.();
      hud._dispatchV10ToolbarTrigger?.('guild', { source: payload.source || 'semantic_action' });
      return true;

    case 'ui.trade':
      hud.closeSettingsPopover?.();
      hud._dispatchV10ToolbarTrigger?.('trade', { source: payload.source || 'semantic_action' });
      return true;

    case 'ui.cooking':
      hud.closeSettingsPopover?.();
      hud._dispatchV10ToolbarTrigger?.('cooking', { source: payload.source || 'semantic_action' });
      return true;

    case 'ui.labyrinth':
      hud.closeSettingsPopover?.();
      hud._dispatchV11ToolbarTrigger?.('labyrinth');
      return true;

    case 'ui.homestead':
      hud.closeSettingsPopover?.();
      hud._dispatchV11ToolbarTrigger?.('homestead');
      return true;

    case 'ui.mount':
      hud.closeSettingsPopover?.();
      hud._dispatchV11ToolbarTrigger?.('mount');
      return true;

    case 'world.interact':
      if (
        !hud.state?.codexOpen &&
        !hud.state?.settingsOpen &&
        Array.isArray(hud.state?.proximityPrompts) &&
        hud.state.proximityPrompts.length > 0 &&
        !hud.state?.combatState?.active
      ) {
        hud.triggerContextualPlaceInteraction?.();
        return true;
      }
      return false;

    case 'camp.short_rest':
      hud.closeSettingsPopover?.();
      hud.callbacks?.onShortRest?.();
      return true;

    case 'combat.end_turn':
      if (!hud.state?.codexOpen && !hud.state?.settingsOpen && hud.state?.combatState?.active) {
        hud.callbacks?.onEndTurn?.();
        return true;
      }
      return false;

    default:
      return false;
  }
}

/**
 * Creates a contract-compliant `InputContext` (`src/contracts/Input.d.ts`) for `InputContextStack`.
 */
export function createHudInputContext(hud, options = {}) {
  return {
    id: options.id || 'hud.chrome',
    priority: Number.isFinite(options.priority) ? Number(options.priority) : 100,
    blocking: Boolean(options.blocking ?? false),
    owner: options.owner || 'DiegeticHudController',
    handle(gameAction) {
      return dispatchSemanticHudAction(hud, gameAction);
    },
  };
}

export default {
  HUD_MODES,
  HUD_MODE_VISIBILITY_RULES,
  HUD_SEMANTIC_ACTIONS,
  normalizeHudMode,
  HudModeController,
  dispatchSemanticHudAction,
  createHudInputContext,
};
