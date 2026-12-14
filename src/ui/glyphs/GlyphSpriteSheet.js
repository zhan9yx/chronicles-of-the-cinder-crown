/**
 * @file src/ui/glyphs/GlyphSpriteSheet.js
 * Single-injection hidden SVG <symbol> sprite sheet manager for Track 1 Heraldic & UI Glyphs.
 *
 * Ensures every glyph path is parsed once in <symbol id="cc-glyph-..."> and reused across
 * HUD, inventory, modals, and tooltips via lightweight <svg><use href="#cc-glyph-..."/></svg>
 * references with zero duplicate DOM path bloat.
 */

export const DEFAULT_SPRITE_SHEET_DOM_ID = 'cc-glyph-sprite-sheet';
export const DIAGNOSTIC_MISSING_SYMBOL_ID = 'cc-glyph-diagnostic-missing';

const DIAGNOSTIC_MISSING_BODY_SVG =
  '<polygon points="12,4 20,12 12,20 4,12" fill="currentColor" fill-opacity="0.22"/>' +
  '<polygon points="12,4 20,12 12,20 4,12"/>' +
  '<path d="M10.5 9.8A1.6 1.6 0 1 1 12.8 11.4C12.2 11.8 12 12.2 12 13M12 15.8V16.2"/>';

export class GlyphSpriteSheet {
  constructor(registry, options = {}) {
    this.registry = registry;
    this.domId = String(options.domId || DEFAULT_SPRITE_SHEET_DOM_ID);
    this._cachedRevision = -1;
    this._cachedSymbolsMarkup = '';
  }

  buildSymbolMarkup(glyph) {
    const vb = glyph.viewBox;
    const sw = glyph.strokeWidth;
    const cap = glyph.strokeLinecap || 'round';
    const join = glyph.strokeLinejoin || 'round';
    return (
      `<symbol id="${glyph.spriteSymbolId}" viewBox="0 0 ${vb} ${vb}" ` +
      `fill="none" stroke="currentColor" stroke-width="${sw}" ` +
      `stroke-linecap="${cap}" stroke-linejoin="${join}">${glyph.bodySvg}</symbol>`
    );
  }

  buildDiagnosticSymbolMarkup() {
    return (
      `<symbol id="${DIAGNOSTIC_MISSING_SYMBOL_ID}" viewBox="0 0 24 24" ` +
      `fill="none" stroke="currentColor" stroke-width="1.5" ` +
      `stroke-linecap="round" stroke-linejoin="round">${DIAGNOSTIC_MISSING_BODY_SVG}</symbol>`
    );
  }

  renderSymbolsInnerMarkup() {
    const rev = this.registry ? this.registry.revision : 0;
    if (this._cachedRevision === rev && this._cachedSymbolsMarkup) {
      return this._cachedSymbolsMarkup;
    }
    const glyphs = this.registry ? this.registry.listGlyphs() : [];
    const parts = new Array(glyphs.length + 1);
    for (let i = 0; i < glyphs.length; i += 1) {
      parts[i] = this.buildSymbolMarkup(glyphs[i]);
    }
    parts[glyphs.length] = this.buildDiagnosticSymbolMarkup();
    this._cachedSymbolsMarkup = parts.join('');
    this._cachedRevision = rev;
    return this._cachedSymbolsMarkup;
  }

  renderSpriteSheetSvg(options = {}) {
    const id = String(options.domId || this.domId);
    const extraClass = options.className ? ` ${options.className}` : '';
    const rev = this.registry ? this.registry.revision : 1;
    const symbols = this.renderSymbolsInnerMarkup();
    return (
      `<svg id="${id}" xmlns="http://www.w3.org/2000/svg" width="0" height="0" ` +
      `class="cc-glyph-sprite-sheet crpg-polychrome-master-defs${extraClass}" ` +
      `data-glyph-revision="${rev}" aria-hidden="true" focusable="false" ` +
      `style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none">` +
      `${symbols}</svg>`
    );
  }

  isMounted(doc = globalThis.document) {
    if (!doc || typeof doc.getElementById !== 'function') return false;
    return Boolean(doc.getElementById(this.domId));
  }

  mount(doc = globalThis.document) {
    if (!doc || typeof doc.getElementById !== 'function' || !doc.body) {
      return null;
    }
    const rev = String(this.registry ? this.registry.revision : 1);
    const existing = doc.getElementById(this.domId);
    if (existing) {
      if (existing.getAttribute?.('data-glyph-revision') !== rev) {
        existing.innerHTML = this.renderSymbolsInnerMarkup();
        existing.setAttribute?.('data-glyph-revision', rev);
      }
      return existing;
    }

    if (typeof doc.createElementNS === 'function') {
      const wrapper = doc.createElement('div');
      wrapper.innerHTML = this.renderSpriteSheetSvg();
      const svgEl = wrapper.firstElementChild;
      if (svgEl) {
        if (doc.body.firstChild && typeof doc.body.insertBefore === 'function') {
          doc.body.insertBefore(svgEl, doc.body.firstChild);
        } else {
          doc.body.appendChild(svgEl);
        }
        return svgEl;
      }
    }
    return null;
  }

  unmount(doc = globalThis.document) {
    if (!doc || typeof doc.getElementById !== 'function') return false;
    const existing = doc.getElementById(this.domId);
    if (!existing) return false;
    if (typeof existing.remove === 'function') {
      existing.remove();
    } else if (existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    return true;
  }
}

export { DIAGNOSTIC_MISSING_BODY_SVG };
export default GlyphSpriteSheet;
