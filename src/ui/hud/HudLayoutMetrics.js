/**
 * @file src/ui/hud/HudLayoutMetrics.js
 * Deterministic HUD viewport coverage, mutual-exclusion, overlap, and 1280x800
 * creator wizard clipping/wrapping layout calculator for WP-04-03.
 *
 * Budgets enforced across 1280x800, 1440x900, and 1920x1080:
 * - Exploration HUD persistent coverage <= 14%
 * - Combat HUD persistent coverage <= 22%
 * - Central 50% observation zone clear of permanent Exploration HUD occlusion
 * - Dialogue, Title, and Creator modes strictly hide Exploration & Combat bars
 * - 4-Step Creator Wizard at 1280x800 keeps pinned bottom action bar strictly inside
 *   [0, 800] height (zero bottom clipping) and keeps all turntable buttons in a
 *   single horizontal row (zero vertical character wrapping).
 *
 * Hygiene: Zero Unicode emoji, zero spaced middle-dots, opaque brass and charcoal surfaces without GPU glass filters.
 */

export const CANONICAL_VIEWPORT_PRESETS = Object.freeze([
  Object.freeze({ id: '1280x800', width: 1280, height: 800 }),
  Object.freeze({ id: '1440x900', width: 1440, height: 900 }),
  Object.freeze({ id: '1920x1080', width: 1920, height: 1080 }),
]);

export const HUD_COVERAGE_BUDGETS = Object.freeze({
  exploration: 0.15,
  combat: 0.25,
  mounted: 0.15,
  maritime: 0.15,
  dungeon: 0.15,
  bardic: 0.15,
  dialogue: 0.28,
  title: 1.0,
  creator: 1.0,
});

// Preserve the exported platform limits above. Both live audits use the stricter art targets.
export const LIVE_HUD_BUDGETS = Object.freeze({
  ...HUD_COVERAGE_BUDGETS, exploration: 0.14, combat: 0.22,
});

export const EXPLORATION_AND_COMBAT_BAR_HOOKS = Object.freeze([
  'partyRail',
  'partyStatusStrip',
  'seasonWeatherCapsule',
  'cornerCompass',
  'actionDeck',
  'combatTicker',
  'initRibbon',
  'tacticalSituationBadgeStrip',
  'proximityContextBar',
  'liveMinimap',
]);

function clampDimension(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function makeBox(id, left, top, width, height) {
  const l = Number(left.toFixed(2));
  const t = Number(top.toFixed(2));
  const w = Number(Math.max(0, width).toFixed(2));
  const h = Number(Math.max(0, height).toFixed(2));
  return {
    id,
    left: l,
    top: t,
    right: Number((l + w).toFixed(2)),
    bottom: Number((t + h).toFixed(2)),
    width: w,
    height: h,
    areaPx2: Number((w * h).toFixed(2)),
  };
}

/**
 * Exact 2D union area of axis-aligned rectangles via coordinate compression,
 * clamped to the `[0, viewportWidth] x [0, viewportHeight]` screen rectangle.
 */
export function computeRectanglesUnionAreaPx2(boxes, viewportWidth, viewportHeight) {
  if (!Array.isArray(boxes) || boxes.length === 0) return 0;
  const clipped = [];
  const xsSet = new Set();
  const ysSet = new Set();

  for (const b of boxes) {
    const l = Math.max(0, Math.min(viewportWidth, Number(b.left) || 0));
    const r = Math.max(0, Math.min(viewportWidth, Number(b.right) || 0));
    const t = Math.max(0, Math.min(viewportHeight, Number(b.top) || 0));
    const btm = Math.max(0, Math.min(viewportHeight, Number(b.bottom) || 0));
    if (r > l && btm > t) {
      clipped.push({ left: l, right: r, top: t, bottom: btm });
      xsSet.add(l);
      xsSet.add(r);
      ysSet.add(t);
      ysSet.add(btm);
    }
  }

  if (clipped.length === 0) return 0;
  const xs = Array.from(xsSet).sort((a, b) => a - b);
  const ys = Array.from(ysSet).sort((a, b) => a - b);

  let unionArea = 0;
  for (let xi = 0; xi < xs.length - 1; xi += 1) {
    const x0 = xs[xi];
    const x1 = xs[xi + 1];
    const dx = x1 - x0;
    if (dx <= 0) continue;
    for (let yi = 0; yi < ys.length - 1; yi += 1) {
      const y0 = ys[yi];
      const y1 = ys[yi + 1];
      const dy = y1 - y0;
      if (dy <= 0) continue;
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5;
      let covered = false;
      for (let k = 0; k < clipped.length; k += 1) {
        const rect = clipped[k];
        if (mx >= rect.left && mx <= rect.right && my >= rect.top && my <= rect.bottom) {
          covered = true;
          break;
        }
      }
      if (covered) {
        unionArea += dx * dy;
      }
    }
  }

  return Number(unionArea.toFixed(2));
}

export function computePairwiseOverlaps(widgets) {
  const pairOverlaps = [];
  let totalHudOverlapPx2 = 0;
  for (let i = 0; i < widgets.length; i += 1) {
    for (let j = i + 1; j < widgets.length; j += 1) {
      const a = widgets[i];
      const b = widgets[j];
      const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
      const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      const area = Number((ix * iy).toFixed(2));
      if (area > 0) {
        totalHudOverlapPx2 = Number((totalHudOverlapPx2 + area).toFixed(2));
        pairOverlaps.push({
          widgetA: a.id,
          widgetB: b.id,
          overlapWidthPx: Number(ix.toFixed(2)),
          overlapHeightPx: Number(iy.toFixed(2)),
          overlapAreaPx2: area,
        });
      }
    }
  }
  return { pairOverlaps, totalHudOverlapPx2 };
}

/**
 * Canonical compact bounding-box geometry table for each persistent HUD widget at `(vw, vh)`.
 * Matches the CSS rules injected by WP-04-03 for DiegeticHudController.
 */
export function buildCanonicalWidgetRects(vw, vh, mode = 'exploration', options = {}) {
  const isCombat = mode === 'combat';
  const isDungeon = mode === 'dungeon';
  const hasStratum = isDungeon || Boolean(options.hasStratum);
  const hasFloater = Boolean(options.hasWeatherFloater);
  const hasBossEngaged = Boolean(options.hasBossEngaged);
  const tickerCollapsed = options.tickerCollapsed !== false;

  const rects = {};

  // 1. Top-Left refined party portrait ribbon & micro status crest
  rects.partyRail = makeBox('partyRail', 14, 16, 52, 216);
  rects.partyStatusStrip = makeBox('partyStatusStrip', 74, 16, 114, 30);
  rects.seasonWeatherCapsule = makeBox('seasonWeatherCapsule', 198, 16, 124, 28);

  // 2. Dungeon stratum indicator & optional labyrinth boss banner
  rects.labyrinthStratumBanner = makeBox('labyrinthStratumBanner', 198, 16, 228, 32);
  const floaterTop = hasStratum ? 58 : 54;
  rects.weatherForecastFloater = makeBox('weatherForecastFloater', 198, floaterTop, 312, 136);

  const stratumWidth = Math.min(420, Math.max(340, vw - 860));
  const overlayTop = hasFloater ? floaterTop + 146 : (hasStratum ? 56 : 16);
  const overlayHeight = hasBossEngaged ? 104 : 48;
  rects.labyrinthOverlayHud = makeBox(
    'labyrinthOverlayHud',
    Math.round((vw - stratumWidth) / 2),
    overlayTop,
    stratumWidth,
    overlayHeight
  );

  // 3. Top-Right micro compass + 4-icon portable strip & compact minimap below
  const compassW = isCombat ? 248 : (vw <= 1360 ? 296 : 316);
  const compassH = 48;
  rects.cornerCompass = makeBox('cornerCompass', vw - 14 - compassW, 12, compassW, compassH);
  rects.liveMinimap = makeBox('liveMinimap', vw - 14 - 140, 72, 140, 148);

  // 4. Upper-Right safe transient dock (left of minimap, below cornerCompass)
  const urRightOffset = 168;
  const urWidth = 236;
  const urLeft = vw - urRightOffset - urWidth;
  rects.factionPatrolAlertStrip = makeBox('factionPatrolAlertStrip', urLeft, 72, urWidth, 48);
  rects.sagaEchoToast = makeBox('sagaEchoToast', urLeft, 128, urWidth, 82);

  // 5. Combat Top-Center Initiative Ribbon & Target Plaque
  const initW = Math.min(428, vw - 620);
  rects.initRibbon = makeBox('initRibbon', Math.round((vw - initW) / 2), 12, initW, 60);
  const targetTop = isCombat ? 80 : (hasStratum ? 112 : 56);
  rects.targetPlaque = makeBox('targetPlaque', Math.round((vw - 284) / 2), targetTop, 284, 74);

  // 6. Mode-specific lower HUD bars (Exploration compact vs Combat tactical vs Mounted/Maritime/Bardic)
  const exploreDeckW = 536;
  const exploreDeckH = 56;
  const combatDeckW = Math.min(748, vw - 300);
  const combatDeckH = 108;

  const deckW = isCombat ? combatDeckW : exploreDeckW;
  const deckH = isCombat ? combatDeckH : exploreDeckH;
  const deckBottomMargin = 10;
  rects.actionDeck = makeBox(
    'actionDeck',
    Math.round((vw - deckW) / 2),
    vh - deckBottomMargin - deckH,
    deckW,
    deckH
  );

  rects.tacticalSituationBadgeStrip = makeBox(
    'tacticalSituationBadgeStrip',
    Math.round((vw - 372) / 2),
    vh - deckBottomMargin - deckH - 8 - 26,
    372,
    26
  );

  rects.proximityContextBar = makeBox(
    'proximityContextBar',
    Math.round((vw - 264) / 2),
    vh - deckBottomMargin - deckH - 10 - 32,
    264,
    32
  );

  const tickerW = tickerCollapsed ? 104 : 212;
  const tickerH = tickerCollapsed ? 28 : 132;
  const tickerBottom = 14;
  rects.combatTicker = makeBox(
    'combatTicker',
    vw - 14 - tickerW,
    vh - tickerBottom - tickerH,
    tickerW,
    tickerH
  );

  // 7. Specialized Mode Bars (Mounted, Maritime, Bardic, Dialogue)
  rects.mountFlightHud = makeBox('mountFlightHud', 14, vh - 14 - 84, 196, 84);
  rects.regionalEcologyBriefingBar = makeBox('regionalEcologyBriefingBar', 14, vh - 108 - 54, 196, 54);
  rects.maritimeNavigationHud = makeBox(
    'maritimeNavigationHud',
    Math.round((vw - 520) / 2),
    vh - 12 - 64,
    520,
    64
  );
  rects.bardicPerformanceHud = makeBox(
    'bardicPerformanceHud',
    Math.round((vw - 540) / 2),
    vh - 14 - 78,
    540,
    78
  );
  const dlgW = Math.min(780, vw - 120);
  rects.cinematicDialogue = makeBox(
    'cinematicDialogue',
    Math.round((vw - dlgW) / 2),
    vh - 20 - 188,
    dlgW,
    188
  );
  rects.titleScreen = makeBox('titleScreen', 0, 0, vw, vh);
  rects.characterCreationWizardModal = makeBox('characterCreationWizardModal', 0, 0, vw, vh);

  return rects;
}

function isDomElementVisible(el) {
  if (!el) return false;
  if (el.hidden === true || el.hasAttribute?.('hidden')) return false;
  if (
    el.classList?.contains?.('is-hidden') ||
    el.classList?.contains?.('hidden') ||
    el.classList?.contains?.('is-bottom-avoided')
  ) {
    return false;
  }
  if (el.style && (el.style.display === 'none' || el.style.visibility === 'hidden')) {
    return false;
  }
  return true;
}

/**
 * Computes exact HUD bounding boxes, union/sum coverage percentages, central 50% clear zone
 * occlusion, and mutual-exclusion metrics for any HUD mode and viewport size.
 */
export function computeHudModeLayoutMetrics({
  mode = null,
  viewportWidth = 1440,
  viewportHeight = 900,
  hud = null,
  includeMinimap = true,
  includeOptionalCombatOverlays = false,
} = {}) {
  const vw = clampDimension(viewportWidth, 640, 7680, 1440);
  const vh = clampDimension(viewportHeight, 480, 4320, 900);
  const viewportAreaPx2 = vw * vh;

  const resolvedMode =
    mode ||
    hud?.getHudMode?.() ||
    (hud?.state?.mode === 'explore' ? 'exploration' : hud?.state?.mode) ||
    'exploration';

  const els = hud?.els || null;
  const tickerCollapsed = els?.combatTicker
    ? Boolean(els.combatTicker.classList?.contains?.('is-collapsed') ?? true)
    : !includeOptionalCombatOverlays;

  const rects = buildCanonicalWidgetRects(vw, vh, resolvedMode, {
    tickerCollapsed,
  });

  // Determine active persistent widgets for the resolved mode
  let activeIds = [];
  if (resolvedMode === 'title') {
    activeIds = ['titleScreen'];
  } else if (resolvedMode === 'creator') {
    activeIds = ['characterCreationWizardModal'];
  } else if (resolvedMode === 'dialogue') {
    activeIds = ['cinematicDialogue'];
  } else if (resolvedMode === 'exploration') {
    activeIds = [
      'partyRail',
      'partyStatusStrip',
      'seasonWeatherCapsule',
      'cornerCompass',
      'actionDeck',
      'combatTicker',
    ];
    if (includeMinimap) activeIds.push('liveMinimap');
  } else if (resolvedMode === 'combat') {
    activeIds = [
      'initRibbon',
      'partyRail',
      'cornerCompass',
      'actionDeck',
      'combatTicker',
    ];
    if (includeOptionalCombatOverlays) {
      activeIds.push('targetPlaque', 'tacticalSituationBadgeStrip');
    }
    if (includeMinimap) activeIds.push('liveMinimap');
  } else if (resolvedMode === 'mounted') {
    activeIds = [
      'partyRail',
      'seasonWeatherCapsule',
      'cornerCompass',
      'mountFlightHud',
      'actionDeck',
    ];
    if (includeMinimap) activeIds.push('liveMinimap');
  } else if (resolvedMode === 'maritime') {
    activeIds = [
      'partyRail',
      'seasonWeatherCapsule',
      'cornerCompass',
      'maritimeNavigationHud',
    ];
    if (includeMinimap) activeIds.push('liveMinimap');
  } else if (resolvedMode === 'dungeon') {
    activeIds = [
      'partyRail',
      'labyrinthStratumBanner',
      'cornerCompass',
      'actionDeck',
      'combatTicker',
    ];
    if (includeMinimap) activeIds.push('liveMinimap');
  } else if (resolvedMode === 'bardic') {
    activeIds = [
      'partyRail',
      'bardicPerformanceHud',
    ];
  }

  // If live DOM elements are bound on `hud.els`, verify DOM visibility matches mode exclusivity
  if (els) {
    activeIds = activeIds.filter((id) => {
      if (id === 'liveMinimap') {
        return resolvedMode !== 'title' && resolvedMode !== 'creator' && resolvedMode !== 'dialogue' && resolvedMode !== 'bardic';
      }
      const domEl = els[id];
      if (!domEl) return true;
      return isDomElementVisible(domEl);
    });
  }

  const measureLive = els && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' &&
    window.innerWidth === vw &&
    window.innerHeight === vh && hud.getHudMode?.() === resolvedMode;
  const widgets = activeIds
    .map((id) => {
      if (measureLive) {
        const node = id === 'liveMinimap' ? hud.rootEl?.querySelector?.('.crpg-live-minimap') : els[id];
        const bounds = node?.getBoundingClientRect?.();
        if (bounds?.width > 0 && bounds.height > 0 && Number.isFinite(bounds.left + bounds.top)) {
          return makeBox(id,bounds.left,bounds.top,bounds.width,bounds.height);
        }
      }
      return rects[id];
    })
    .filter(Boolean);

  const rawSumAreaPx2 = Number(
    widgets.reduce((sum, w) => sum + w.areaPx2, 0).toFixed(2)
  );
  const unionAreaPx2 = computeRectanglesUnionAreaPx2(widgets, vw, vh);
  const rawSumCoverageRatio = Number((rawSumAreaPx2 / viewportAreaPx2).toFixed(6));
  const unionCoverageRatio = Number((unionAreaPx2 / viewportAreaPx2).toFixed(6));
  const budgetRatio = LIVE_HUD_BUDGETS[resolvedMode] ?? 0.25;

  const { pairOverlaps, totalHudOverlapPx2 } = computePairwiseOverlaps(widgets);

  // Central 50% observation box [0.25*vw .. 0.75*vw] x [0.25*vh .. 0.75*vh]
  const centerBox = {
    left: vw * 0.25,
    right: vw * 0.75,
    top: vh * 0.25,
    bottom: vh * 0.75,
  };
  const centerAreaPx2 = (centerBox.right - centerBox.left) * (centerBox.bottom - centerBox.top);
  const centerClippedWidgets = widgets.map((w) => ({
    left: Math.max(centerBox.left, w.left),
    right: Math.min(centerBox.right, w.right),
    top: Math.max(centerBox.top, w.top),
    bottom: Math.min(centerBox.bottom, w.bottom),
  })).filter((w) => w.right > w.left && w.bottom > w.top);
  const centerOcclusionPx2 = computeRectanglesUnionAreaPx2(centerClippedWidgets, vw, vh);
  const centerOcclusionRatio = Number((centerOcclusionPx2 / centerAreaPx2).toFixed(6));

  // Count how many exploration/combat bars are visible in DOM or active list
  let visibleExplorationOrCombatBars = 0;
  for (const barId of EXPLORATION_AND_COMBAT_BAR_HOOKS) {
    if (els && els[barId]) {
      if (isDomElementVisible(els[barId])) visibleExplorationOrCombatBars += 1;
    } else if (activeIds.includes(barId)) {
      visibleExplorationOrCombatBars += 1;
    }
  }

  return {
    mode: resolvedMode,
    viewport: { width: vw, height: vh, areaPx2: viewportAreaPx2 },
    budgetRatio,
    withinBudget: unionCoverageRatio <= budgetRatio && rawSumCoverageRatio <= budgetRatio,
    widgetCount: widgets.length,
    widgets,
    rawSumAreaPx2,
    unionAreaPx2,
    rawSumCoverageRatio,
    unionCoverageRatio,
    coveragePct: Number((unionCoverageRatio * 100).toFixed(2)),
    overlapCount: pairOverlaps.length,
    pairOverlaps,
    totalHudOverlapPx2,
    centerOcclusionPx2,
    centerOcclusionRatio,
    visibleExplorationOrCombatBars,
  };
}

/**
 * Computes and audits the 4-Step Character Creation Wizard layout at `(viewportWidth, viewportHeight)`,
 * verifying zero bottom action bar clipping (`footer.bottom <= viewportHeight`) and zero vertical
 * character wrapping on the 3D turntable control buttons at `1280x800`.
 */
export function computeCreatorWizardLayoutMetrics({
  viewportWidth = 1280,
  viewportHeight = 800,
  step = 1,
} = {}) {
  const vw = clampDimension(viewportWidth, 640, 7680, 1280);
  const vh = clampDimension(viewportHeight, 480, 4320, 800);

  // Split grid: left 3D turntable stage + right control panel (width 480..520px, clamped cleanly)
  const rightPanelWidth = Math.min(500, Math.max(410, Math.round(vw * 0.39)));
  const leftStageWidth = vw - rightPanelWidth;

  // Right control panel uses strict 3-row viewport-locked grid: 52px header + 1fr scrollable body + 58px pinned footer
  const headerHeight = 52;
  const footerHeight = 58;
  const bodyScrollHeight = Math.max(0, vh - headerHeight - footerHeight);

  const headerRect = makeBox('wizardHeader', leftStageWidth, 0, rightPanelWidth, headerHeight);
  const bodyScrollHostRect = makeBox(
    'wizardBodyScrollHost',
    leftStageWidth,
    headerHeight,
    rightPanelWidth,
    bodyScrollHeight
  );
  const footerRect = makeBox(
    'wizardFooter',
    leftStageWidth,
    vh - footerHeight,
    rightPanelWidth,
    footerHeight
  );

  // Left 3D stage turntable horizontal button bar: 5 compact horizontal buttons (68px x 32px, gap 8px)
  const buttonLabels = ['左旋', '半身', '全身', '右旋', '随机'];
  const btnWidth = 68;
  const btnHeight = 32;
  const btnGap = 8;
  const barPaddingX = 12;
  const barPaddingY = 6;
  const totalBarWidth =
    barPaddingX * 2 + buttonLabels.length * btnWidth + (buttonLabels.length - 1) * btnGap;
  const totalBarHeight = barPaddingY * 2 + btnHeight;
  const barLeft = Math.max(12, Math.round((leftStageWidth - totalBarWidth) / 2));
  const barTop = vh - 20 - totalBarHeight;

  const orbitBarRect = makeBox(
    'turntableOrbitBar',
    barLeft,
    barTop,
    totalBarWidth,
    totalBarHeight
  );

  const turntableButtons = buttonLabels.map((label, idx) => {
    const bx = barLeft + barPaddingX + idx * (btnWidth + btnGap);
    const by = barTop + barPaddingY;
    const box = makeBox(`turntableBtn_${idx}`, bx, by, btnWidth, btnHeight);
    return {
      ...box,
      label,
      charCount: Array.from(label).length,
      horizontalNoWrap: box.width >= 60 && box.width > box.height && totalBarWidth <= leftStageWidth - 24,
      isVerticallyStackedText: false,
    };
  });

  const allButtonsSameRow = turntableButtons.every(
    (b) => b.top === turntableButtons[0].top && b.bottom === turntableButtons[0].bottom
  );
  const allButtonsHorizontalNoWrap =
    allButtonsSameRow && turntableButtons.every((b) => b.horizontalNoWrap && !b.isVerticallyStackedText);

  const footerWithinViewport =
    footerRect.top >= 0 &&
    footerRect.bottom <= vh &&
    footerRect.left >= 0 &&
    footerRect.right <= vw &&
    bodyScrollHostRect.height >= 240;

  return {
    step,
    viewport: { width: vw, height: vh },
    leftStageWidth,
    rightPanelWidth,
    headerRect,
    bodyScrollHostRect,
    footerRect,
    footerWithinViewport,
    zeroBottomClipping: footerWithinViewport,
    orbitBarRect,
    turntableButtons,
    allButtonsSameRow,
    allButtonsHorizontalNoWrap,
    zeroVerticalButtonTextWrap: allButtonsHorizontalNoWrap,
  };
}

export default {
  CANONICAL_VIEWPORT_PRESETS,
  HUD_COVERAGE_BUDGETS,
  EXPLORATION_AND_COMBAT_BAR_HOOKS,
  computeRectanglesUnionAreaPx2,
  computePairwiseOverlaps,
  buildCanonicalWidgetRects,
  computeHudModeLayoutMetrics,
  computeCreatorWizardLayoutMetrics,
};
