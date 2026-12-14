/**
 * @file src/ui/design/DesignSystem.js
 * Programmatic token dictionary, WCAG 2.1 contrast calculator, UI.d.ts z-index budget
 * resolver, and idempotent stylesheet/token injection helpers for Chronicles of the Cinder Crown.
 *
 * Isomorphic ESM: zero DOM globals accessed at import time; safe in Node.js test runners
 * and browser / WKWebView runtimes.
 */

export const DESIGN_SYSTEM_VERSION = 1;

export const DESIGN_LAYER_FILES = Object.freeze([
  'tokens.css',
  'typography.css',
  'components.css',
  'motion.css',
  'accessibility.css',
  'legacy-overrides.css',
]);

export const Z_INDEX_BUDGET = Object.freeze({
  canvas: 0,
  worldMarkers: 100,
  hud: 200,
  panel: 300,
  modalBackdrop: 400,
  modal: 500,
  popover: 600,
  toast: 700,
  systemOverlay: 800,
});

export const DESIGN_TOKENS = Object.freeze({
  surfaces: Object.freeze({
    surface0: '#101316',
    surface1: '#191D20',
    surface2: '#22272C',
    elevated: '#282E34',
    slot: '#13171B',
    scrim: 'rgba(10, 12, 15, 0.74)',
    parchment: '#D9C6A1',
    parchmentLight: '#EAE0C8',
    parchmentAged: '#C5AF87',
  }),
  borders: Object.freeze({
    subtle: '#3A3631',
    bronze: '#96734B',
    bronzeStrong: '#B68F60',
    parchment: '#8C744E',
  }),
  accents: Object.freeze({
    ember: '#E2B86C',
    emberHover: '#F0CA82',
    crimson: '#A8382B',
    crimsonHover: '#C04536',
  }),
  status: Object.freeze({
    hp: '#E28073',
    hpFill: '#B94438',
    mp: '#7FB6DC',
    mpFill: '#3B76A8',
    stamina: '#DDB762',
    staminaFill: '#B38A34',
    success: '#93BD8C',
    warning: '#E5B45B',
    danger: '#E68576',
  }),
  text: Object.freeze({
    primary: '#EFE6D3',
    secondary: '#C6BBA8',
    muted: '#9E9484',
    onEmber: '#16120C',
    onCrimson: '#FAF1E2',
    parchmentPrimary: '#221911',
    parchmentSecondary: '#4A3A28',
    parchmentRubric: '#781F1C',
  }),
  spacingPx: Object.freeze({
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    7: 28,
    8: 32,
    9: 36,
    10: 40,
    11: 44,
    12: 48,
  }),
  radiiPx: Object.freeze({
    sm: 2,
    md: 4,
    lg: 6,
  }),
  controlsPx: Object.freeze({
    height: 40,
    heightPrimary: 44,
    touchTargetMin: 44,
  }),
  zIndex: Z_INDEX_BUDGET,
  motionMs: Object.freeze({
    fast: 120,
    normal: 160,
    panel: 220,
  }),
  cssVariables: Object.freeze({
    '--cc-surface-0': '#101316',
    '--cc-surface-1': '#191D20',
    '--cc-surface-2': '#22272C',
    '--cc-surface-elevated': '#282E34',
    '--cc-surface-slot': '#13171B',
    '--cc-surface-scrim': 'rgba(10, 12, 15, 0.74)',
    '--cc-surface-parchment': '#D9C6A1',
    '--cc-border-subtle': '#3A3631',
    '--cc-border-bronze': '#96734B',
    '--cc-border-bronze-strong': '#B68F60',
    '--cc-accent-ember': '#E2B86C',
    '--cc-accent-crimson': '#A8382B',
    '--cc-status-hp': '#E28073',
    '--cc-status-mp': '#7FB6DC',
    '--cc-status-stamina': '#DDB762',
    '--cc-status-success': '#93BD8C',
    '--cc-status-warning': '#E5B45B',
    '--cc-status-danger': '#E68576',
    '--cc-text-primary': '#EFE6D3',
    '--cc-text-secondary': '#C6BBA8',
    '--cc-text-muted': '#9E9484',
    '--cc-text-on-ember': '#16120C',
    '--cc-text-on-crimson': '#FAF1E2',
    '--cc-space-1': '4px',
    '--cc-space-2': '8px',
    '--cc-space-3': '12px',
    '--cc-space-4': '16px',
    '--cc-space-5': '20px',
    '--cc-space-6': '24px',
    '--cc-space-7': '28px',
    '--cc-space-8': '32px',
    '--cc-space-9': '36px',
    '--cc-space-10': '40px',
    '--cc-space-11': '44px',
    '--cc-space-12': '48px',
    '--cc-radius-sm': '2px',
    '--cc-radius-md': '4px',
    '--cc-radius-lg': '6px',
    '--cc-control-height': '40px',
    '--cc-control-height-primary': '44px',
    '--cc-touch-target-min': '44px',
    '--cc-z-canvas': '0',
    '--cc-z-world-markers': '100',
    '--cc-z-hud': '200',
    '--cc-z-panel': '300',
    '--cc-z-modal-backdrop': '400',
    '--cc-z-modal': '500',
    '--cc-z-popover': '600',
    '--cc-z-toast': '700',
    '--cc-z-system-overlay': '800',
    '--cc-motion-fast': '120ms',
    '--cc-motion-normal': '160ms',
    '--cc-motion-panel': '220ms',
  }),
});

/**
 * Maps a UI.d.ts ModalLayer ('modal' | 'confirm' | 'popover') onto its canonical
 * Z-Index value strictly within the [0, 800] budget.
 */
export function resolveModalLayerZIndex(layer = 'modal') {
  if (layer === 'modal') return Z_INDEX_BUDGET.modal;
  if (layer === 'confirm') return Z_INDEX_BUDGET.modal + 50;
  if (layer === 'popover') return Z_INDEX_BUDGET.popover;
  throw new RangeError(
    `Unsupported ModalLayer "${String(layer)}". Expected "modal", "confirm", or "popover"`
  );
}

/**
 * Parses #RGB, #RRGGBB, #RRGGBBAA, rgb(), or rgba() into { r, g, b, a } in [0..255] / [0..1].
 * When alpha < 1 and backdrop is supplied, composites foreground over backdrop.
 */
export function parseCssColorToRgb(colorInput, backdropInput = null) {
  if (colorInput && typeof colorInput === 'object' && typeof colorInput.r === 'number') {
    return {
      r: colorInput.r,
      g: colorInput.g,
      b: colorInput.b,
      a: typeof colorInput.a === 'number' ? colorInput.a : 1,
    };
  }
  if (typeof colorInput !== 'string') {
    throw new TypeError(`Expected CSS color string, received ${String(colorInput)}`);
  }
  const raw = colorInput.trim();
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 1;

  if (raw.startsWith('#')) {
    const hex = raw.slice(1);
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6 || hex.length === 8) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
      if (hex.length === 8) {
        a = parseInt(hex.slice(6, 8), 16) / 255;
      }
    } else {
      throw new RangeError(`Unsupported hex color format: "${raw}"`);
    }
  } else {
    const m = raw.match(
      /^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*[,/]\s*([0-9.]+))?\s*\)$/i
    );
    if (!m) {
      throw new RangeError(`Unsupported CSS color syntax: "${raw}"`);
    }
    r = Number(m[1]);
    g = Number(m[2]);
    b = Number(m[3]);
    a = m[4] !== undefined ? Number(m[4]) : 1;
  }

  if (
    !Number.isFinite(r) ||
    !Number.isFinite(g) ||
    !Number.isFinite(b) ||
    !Number.isFinite(a) ||
    r < 0 ||
    r > 255 ||
    g < 0 ||
    g > 255 ||
    b < 0 ||
    b > 255 ||
    a < 0 ||
    a > 1
  ) {
    throw new RangeError(`Out-of-range channel in CSS color "${raw}"`);
  }

  if (a < 1 && backdropInput) {
    const bg = parseCssColorToRgb(backdropInput);
    return {
      r: r * a + bg.r * (1 - a),
      g: g * a + bg.g * (1 - a),
      b: b * a + bg.b * (1 - a),
      a: 1,
    };
  }

  return { r, g, b, a };
}

/**
 * Computes WCAG 2.1 relative luminance in [0, 1] for a CSS color string or { r, g, b }.
 */
export function computeRelativeLuminance(colorInput) {
  const { r, g, b } = parseCssColorToRgb(colorInput);
  const linearize = (channel255) => {
    const s = channel255 / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Computes WCAG 2.1 contrast ratio in [1, 21] between foreground and background colors.
 * If `fg` has alpha < 1, composites `fg` over `bg` first.
 */
export function computeContrastRatio(fg, bg) {
  const bgRgb = parseCssColorToRgb(bg);
  const fgRgb = parseCssColorToRgb(fg, bgRgb);
  const lumFg = computeRelativeLuminance(fgRgb);
  const lumBg = computeRelativeLuminance(bgRgb);
  const brighter = Math.max(lumFg, lumBg);
  const darker = Math.min(lumFg, lumBg);
  return (brighter + 0.05) / (darker + 0.05);
}

/**
 * Audits all core text/surface, button CTA, parchment, and border-contrast pairs
 * against WCAG 2.1 AA thresholds (body text >= 4.5:1, non-text / large headings >= 3.0:1).
 */
export function auditDesignTokenContrast() {
  const darkSurfaces = [
    ['surface0', DESIGN_TOKENS.surfaces.surface0],
    ['surface1', DESIGN_TOKENS.surfaces.surface1],
    ['surface2', DESIGN_TOKENS.surfaces.surface2],
    ['elevated', DESIGN_TOKENS.surfaces.elevated],
  ];
  const darkTexts = [
    ['text.primary', DESIGN_TOKENS.text.primary, 4.5],
    ['text.secondary', DESIGN_TOKENS.text.secondary, 4.5],
    ['text.muted', DESIGN_TOKENS.text.muted, 4.5],
    ['accents.ember', DESIGN_TOKENS.accents.ember, 4.5],
    ['borders.bronze', DESIGN_TOKENS.borders.bronze, 3.0],
  ];

  const pairs = [];
  let minBodyContrast = Infinity;
  let allOk = true;

  for (const [fgName, fgHex, minRequired] of darkTexts) {
    for (const [bgName, bgHex] of darkSurfaces) {
      const ratio = Number(computeContrastRatio(fgHex, bgHex).toFixed(2));
      const ok = ratio >= minRequired;
      if (!ok) allOk = false;
      if (minRequired >= 4.5 && ratio < minBodyContrast) {
        minBodyContrast = ratio;
      }
      pairs.push({ fgName, fgHex, bgName, bgHex, ratio, minRequired, ok });
    }
  }

  const extraPairs = [
    ['text.onEmber', DESIGN_TOKENS.text.onEmber, 'accents.ember', DESIGN_TOKENS.accents.ember, 4.5],
    ['text.onCrimson', DESIGN_TOKENS.text.onCrimson, 'accents.crimson', DESIGN_TOKENS.accents.crimson, 4.5],
    [
      'text.parchmentPrimary',
      DESIGN_TOKENS.text.parchmentPrimary,
      'surfaces.parchment',
      DESIGN_TOKENS.surfaces.parchment,
      4.5,
    ],
    [
      'text.parchmentSecondary',
      DESIGN_TOKENS.text.parchmentSecondary,
      'surfaces.parchment',
      DESIGN_TOKENS.surfaces.parchment,
      4.5,
    ],
  ];

  for (const [fgName, fgHex, bgName, bgHex, minRequired] of extraPairs) {
    const ratio = Number(computeContrastRatio(fgHex, bgHex).toFixed(2));
    const ok = ratio >= minRequired;
    if (!ok) allOk = false;
    if (minRequired >= 4.5 && ratio < minBodyContrast) {
      minBodyContrast = ratio;
    }
    pairs.push({ fgName, fgHex, bgName, bgHex, ratio, minRequired, ok });
  }

  return {
    ok: allOk,
    minBodyContrast,
    pairs,
  };
}

/**
 * Applies `--cc-*` CSS Custom Properties onto a DOM element (defaults to documentElement).
 */
export function applyRootDesignTokens(targetElement = null, overrides = {}) {
  const el =
    targetElement ||
    (typeof document !== 'undefined' ? document.documentElement : null);
  if (!el || !el.style || typeof el.style.setProperty !== 'function') {
    return { applied: false, count: 0 };
  }
  const merged = {
    ...DESIGN_TOKENS.cssVariables,
    ...(overrides && typeof overrides === 'object' ? overrides : {}),
  };
  let count = 0;
  for (const [prop, val] of Object.entries(merged)) {
    if (prop.startsWith('--')) {
      el.style.setProperty(prop, String(val));
      count += 1;
    }
  }
  return { applied: true, count };
}

/**
 * Idempotently injects the Design System stylesheet link (or inline CSS text) into `doc.head`
 * and returns a `{ injected, element, dispose() }` lifecycle handle.
 */
export function injectDesignSystemStyles(options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null);
  if (!doc || !doc.head || typeof doc.createElement !== 'function') {
    return { injected: false, element: null, dispose: () => {} };
  }

  const markerId = options.id || 'cc-design-system-stylesheet';
  const existing = typeof doc.getElementById === 'function' ? doc.getElementById(markerId) : null;
  if (existing) {
    return {
      injected: false,
      element: existing,
      dispose: () => {
        if (existing.parentNode) existing.parentNode.removeChild(existing);
      },
    };
  }

  let el = null;
  if (typeof options.cssText === 'string') {
    el = doc.createElement('style');
    el.id = markerId;
    el.textContent = options.cssText;
  } else {
    el = doc.createElement('link');
    el.id = markerId;
    el.rel = 'stylesheet';
    el.href = options.href || '/src/ui/SvgIconsAndTheme.css';
  }

  doc.head.appendChild(el);
  return {
    injected: true,
    element: el,
    dispose: () => {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    },
  };
}
