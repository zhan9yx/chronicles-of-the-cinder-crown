// Synchronous compatibility entry for legacy callers and unit tests.
// ui-preview.html boots through ./uiPreviewBoot.js so the initial title view
// avoids loading the full HUD, minimap, and glyph bundles eagerly.
import { applyRootDesignTokens } from '../ui/design/index.js';
import { mountGlyphSpriteSheet } from '../ui/glyphs/index.js';
import { DiegeticHudController } from '../ui/DiegeticHudController.js';
import { LiveWorldMinimapWidget } from '../ui/CartographicAtlasAndPortraits.js';
import { InteractiveDialogueModalUI } from '../ui/InteractiveDialogueModalUI.js';
import { resolveZoneRealmPolicy } from '../core/RealmVisibilityPolicy.js';
import { buildPersonalTravelJournalView } from '../core/DiscoveryJournalRules.js';
import { getPublicFortuneView } from '../core/HiddenLuckService.js';
import {
  PREVIEW_DIALOGUE_CONTEXT,
  PREVIEW_DIALOGUE_NPC,
  buildPreviewTitleConfig,
  composeSampleWave8ViewData,
  renderHudView,
  syncPreviewSwitcher,
} from './uiPreviewViews.js';

export function buildSampleWave8ViewData() {
  return composeSampleWave8ViewData({
    resolveZoneRealmPolicy: resolveZoneRealmPolicy,
    buildPersonalTravelJournalView: buildPersonalTravelJournalView,
    getPublicFortuneView: getPublicFortuneView,
  });
}

export function mountPreview(root, view, params = new URLSearchParams()) {
  const navigate = (next) => {
    const nextParams = new URLSearchParams(params ? params.toString() : '');
    nextParams.set('view', next);
    if (typeof window !== 'undefined' && window.location) {
      window.location.search = nextParams.toString();
    }
  };
  let hud = null;
  hud = new DiegeticHudController({
    rootEl: root,
    titleConfig: buildPreviewTitleConfig(navigate, () => hud),
  });
  if (view === 'title' || view === 'creator') {
    hud.showTitleScreen();
    if (view === 'creator') {
      hud.openCharacterCreationWizard({
        step: Number(params.get('step')) || 4,
        raceId: 'dwarf',
        classId: 'fighter',
        name: '索林·铜砧',
        seed: 'CINDER-7042',
        onConfirm: () => navigate('hud'),
      });
    }
    return hud;
  }
  hud.hideTitleScreen();
  switch (view) {
    case 'hud':
    case 'combat':
      renderHudView(hud, view === 'combat', params.get('realm') === 'wild', {
        resolveZoneRealmPolicy: resolveZoneRealmPolicy,
        LiveWorldMinimapWidget: LiveWorldMinimapWidget,
      });
      break;
    case 'coop':
      hud.v11Panels.openMultiplayerCoopLobbyModal({ connectionState: 'DISCONNECTED' });
      break;
    case 'dialogue':
      hud.setHudMode('dialogue');
      new InteractiveDialogueModalUI({ mountParent: root }).openDialogue(
        { ...PREVIEW_DIALOGUE_NPC },
        { ...PREVIEW_DIALOGUE_CONTEXT }
      );
      break;
    case 'guild': hud.openGuildBoardModal({}); break;
    case 'cooking': hud.openCookingModal({}); break;
    case 'fishing': hud.openFishingOverlay({}); break;
    case 'trade': hud.openRegionalTradeModal({ onSite: true, distanceM: 1.5, partyGold: 240 }); break;
    default:
      hud.openWave8RosterAndCodexModal(
        ['estate', 'roster'].includes(view) ? view : 'codex',
        buildSampleWave8ViewData()
      );
  }
  return hud;
}

function boot(root) {
  applyRootDesignTokens();
  mountGlyphSpriteSheet();
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view') || 'title';
  syncPreviewSwitcher(document.getElementById('preview-switcher'), view, params);
  mountPreview(root, view, params);
  window.__UI_PREVIEW_READY__ = view;
}

const root = typeof document !== 'undefined' && document.getElementById('preview-root');
if (root && (!root.hasAttribute || !root.hasAttribute('data-preview-managed'))) boot(root);
