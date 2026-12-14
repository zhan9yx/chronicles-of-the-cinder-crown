/**
 * @file src/ui/design/index.js
 * Public barrel exports for the Chronicles of the Cinder Crown UI Design System (WP-04-01).
 */

export {
  DESIGN_SYSTEM_VERSION,
  DESIGN_LAYER_FILES,
  Z_INDEX_BUDGET,
  DESIGN_TOKENS,
  resolveModalLayerZIndex,
  parseCssColorToRgb,
  computeRelativeLuminance,
  computeContrastRatio,
  auditDesignTokenContrast,
  applyRootDesignTokens,
  injectDesignSystemStyles,
} from './DesignSystem.js';

export const TACTILE_CRAFT_STYLESHEET = 'crpg-tactile-craft.css';
