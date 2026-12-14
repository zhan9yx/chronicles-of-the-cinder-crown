/**
 * @file src/ui/glyphs/index.js
 * Public ESM barrel for Track 1 Heraldic & UI Semantic SVG Glyphs.
 */

import { HERALDIC_GLYPH_CATALOG, HERALDIC_GLYPH_CATEGORIES } from './HeraldicGlyphCatalog.js';
import {
  GlyphRegistry,
  glyphIdToSymbolId,
  normalizeGlyphLookupKey,
} from './GlyphRegistry.js';
import {
  DEFAULT_SPRITE_SHEET_DOM_ID,
  DIAGNOSTIC_MISSING_SYMBOL_ID,
  GlyphSpriteSheet,
} from './GlyphSpriteSheet.js';

export const GLOBAL_GLYPH_REGISTRY = new GlyphRegistry({
  initialGlyphs: HERALDIC_GLYPH_CATALOG,
});

export const GLOBAL_GLYPH_SPRITE_SHEET = GLOBAL_GLYPH_REGISTRY.spriteSheet;

export function hasGlyph(idOrAlias) {
  return GLOBAL_GLYPH_REGISTRY.hasGlyph(idOrAlias);
}

export function resolveGlyphId(idOrAlias) {
  return GLOBAL_GLYPH_REGISTRY.resolveGlyphId(idOrAlias);
}

export function getGlyph(idOrAlias, options = {}) {
  return GLOBAL_GLYPH_REGISTRY.getGlyph(idOrAlias, options);
}

export function renderGlyphSvg(idOrAlias, options = {}) {
  return GLOBAL_GLYPH_REGISTRY.renderGlyphSvg(idOrAlias, options);
}

export function renderGlyphDataUrl(idOrAlias, options = {}) {
  return GLOBAL_GLYPH_REGISTRY.renderGlyphDataUrl(idOrAlias, options);
}

export function renderGlyphSpriteSheetSvg(options = {}) {
  return GLOBAL_GLYPH_SPRITE_SHEET.renderSpriteSheetSvg(options);
}

export function mountGlyphSpriteSheet(doc = globalThis.document) {
  return GLOBAL_GLYPH_SPRITE_SHEET.mount(doc);
}

export function unmountGlyphSpriteSheet(doc = globalThis.document) {
  return GLOBAL_GLYPH_SPRITE_SHEET.unmount(doc);
}

export function toGlyphIconRef(idOrAlias) {
  return GLOBAL_GLYPH_REGISTRY.toGlyphIconRef(idOrAlias);
}

export function exportGlyphManifest() {
  return GLOBAL_GLYPH_REGISTRY.exportIconManifest();
}

export {
  HERALDIC_GLYPH_CATALOG,
  HERALDIC_GLYPH_CATEGORIES,
  GlyphRegistry,
  GlyphSpriteSheet,
  DEFAULT_SPRITE_SHEET_DOM_ID,
  DIAGNOSTIC_MISSING_SYMBOL_ID,
  glyphIdToSymbolId,
  normalizeGlyphLookupKey,
};
