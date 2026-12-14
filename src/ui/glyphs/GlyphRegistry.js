/**
 * @file src/ui/glyphs/GlyphRegistry.js
 * Authoritative Track 1 Heraldic & UI Semantic SVG Glyph Registry aligned with
 * src/contracts/Assets.d.ts (GlyphManifestEntry / IconManifest) and src/contracts/UI.d.ts (GlyphIconRef).
 */

import { CONTRACT_VERSION } from '../../contracts/validators.js';
import {
  DIAGNOSTIC_MISSING_BODY_SVG,
  DIAGNOSTIC_MISSING_SYMBOL_ID,
  GlyphSpriteSheet,
} from './GlyphSpriteSheet.js';

const ALLOWED_VIEWBOXES = new Set([24, 32]);
const ALLOWED_STROKE_WIDTHS = new Set([1.5, 2]);
const ALLOWED_LINECAPS = new Set(['round', 'square']);

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function normalizeGlyphLookupKey(rawKey) {
  if (typeof rawKey !== 'string') return '';
  return rawKey.trim().toLowerCase();
}

export function glyphIdToSymbolId(glyphId) {
  const slug = String(glyphId || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `cc-glyph-${slug || 'unknown'}`;
}

export class GlyphRegistry {
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this._revision = 1;
    this._glyphs = new Map();
    this._aliasToId = new Map();
    this._warnedMissingKeys = new Set();
    this._warnLogger =
      typeof options.onMissingGlyph === 'function'
        ? options.onMissingGlyph
        : (msg) => {
            if (typeof console !== 'undefined' && typeof console.warn === 'function') {
              console.warn(msg);
            }
          };
    this.spriteSheet = new GlyphSpriteSheet(this, options.spriteOptions);

    if (Array.isArray(options.initialGlyphs) && options.initialGlyphs.length > 0) {
      this.registerGlyphs(options.initialGlyphs);
    }
  }

  get revision() {
    return this._revision;
  }

  get size() {
    return this._glyphs.size;
  }

  registerGlyph(definition) {
    if (!definition || typeof definition !== 'object') {
      throw new TypeError('GlyphRegistry.registerGlyph requires a glyph definition object');
    }
    const id = String(definition.id || '').trim();
    if (!id || !/^[a-z0-9][a-z0-9._-]{1,79}$/.test(id)) {
      throw new Error(`Invalid glyph id "${id}"`);
    }
    const viewBox = Number(definition.viewBox);
    if (!ALLOWED_VIEWBOXES.has(viewBox)) {
      throw new RangeError(`Glyph "${id}" viewBox must be 24 or 32, received ${definition.viewBox}`);
    }
    const strokeWidth = Number(definition.strokeWidth ?? (viewBox === 32 ? 2 : 1.5));
    if (!ALLOWED_STROKE_WIDTHS.has(strokeWidth)) {
      throw new RangeError(`Glyph "${id}" strokeWidth must be 1.5 or 2, received ${definition.strokeWidth}`);
    }
    const strokeLinecap = String(definition.strokeLinecap || 'round');
    if (!ALLOWED_LINECAPS.has(strokeLinecap)) {
      throw new RangeError(`Glyph "${id}" strokeLinecap must be "round" or "square"`);
    }
    const bodySvg = String(definition.bodySvg || '').trim();
    if (!bodySvg) {
      throw new Error(`Glyph "${id}" bodySvg cannot be empty`);
    }

    const spriteSymbolId = String(definition.spriteSymbolId || glyphIdToSymbolId(id));
    const source = String(definition.source || `art/glyphs/svg/${id}.svg`);
    const labelKey = String(definition.labelKey || `glyph.${id}`);
    const semantic = String(definition.semantic || id).trim();
    const nameZh = String(definition.nameZh || semantic).trim();
    const category = String(definition.category || 'general').trim();
    const rawAliases = Array.isArray(definition.aliases) ? definition.aliases : [];
    const cleanAliases = [];
    const seenAliases = new Set([id.toLowerCase()]);

    for (let i = 0; i < rawAliases.length; i += 1) {
      const al = normalizeGlyphLookupKey(rawAliases[i]);
      if (al && !seenAliases.has(al)) {
        seenAliases.add(al);
        cleanAliases.push(al);
      }
    }

    this._revision += 1;
    const record = Object.freeze({
      id,
      semantic,
      nameZh,
      category,
      viewBox,
      strokeWidth,
      strokeLinecap,
      strokeLinejoin: String(definition.strokeLinejoin || 'round'),
      source,
      spriteSymbolId,
      labelKey,
      aliases: Object.freeze(cleanAliases),
      bodySvg,
      revision: Number.isInteger(definition.revision) && definition.revision >= 1 ? definition.revision : 1,
    });

    this._glyphs.set(id, record);
    this._aliasToId.set(id.toLowerCase(), id);
    this._aliasToId.set(spriteSymbolId.toLowerCase(), id);
    for (let i = 0; i < cleanAliases.length; i += 1) {
      const al = cleanAliases[i];
      if (!this._aliasToId.has(al)) {
        this._aliasToId.set(al, id);
      }
    }

    return record;
  }

  registerGlyphs(list) {
    if (!Array.isArray(list)) return [];
    const out = new Array(list.length);
    for (let i = 0; i < list.length; i += 1) {
      out[i] = this.registerGlyph(list[i]);
    }
    return out;
  }

  resolveGlyphId(idOrAlias) {
    const norm = normalizeGlyphLookupKey(idOrAlias);
    if (!norm) return null;
    if (this._glyphs.has(idOrAlias)) return idOrAlias;
    return this._aliasToId.get(norm) || null;
  }

  hasGlyph(idOrAlias) {
    return this.resolveGlyphId(idOrAlias) !== null;
  }

  _reportMissingGlyph(rawKey) {
    const keyStr = String(rawKey ?? '');
    if (!this._warnedMissingKeys.has(keyStr)) {
      this._warnedMissingKeys.add(keyStr);
      this._warnLogger(`[GlyphRegistry] Unregistered glyph ID requested: "${keyStr}"`);
    }
  }

  getMissingLookupWarnings() {
    return Array.from(this._warnedMissingKeys);
  }

  clearMissingLookupWarnings() {
    this._warnedMissingKeys.clear();
  }

  getGlyph(idOrAlias, options = {}) {
    const resolved = this.resolveGlyphId(idOrAlias);
    if (!resolved) {
      if (options.strict === true) {
        throw new Error(`[GlyphRegistry] Unknown glyph ID "${idOrAlias}"`);
      }
      if (options.warnOnMissing !== false) {
        this._reportMissingGlyph(idOrAlias);
      }
      return null;
    }
    return this._glyphs.get(resolved) || null;
  }

  listGlyphs(categoryFilter = null) {
    const all = Array.from(this._glyphs.values());
    if (!categoryFilter) return all;
    return all.filter((g) => g.category === categoryFilter);
  }

  listGlyphIds() {
    return Array.from(this._glyphs.keys());
  }

  /**
   * Produces a canonical UI.d.ts GlyphIconRef ({ track: 'glyph', glyphId, viewBox, labelKey }).
   */
  toGlyphIconRef(idOrAlias) {
    const glyph = this.getGlyph(idOrAlias, { warnOnMissing: false });
    if (!glyph) return null;
    return {
      track: 'glyph',
      glyphId: glyph.id,
      viewBox: glyph.viewBox,
      labelKey: glyph.labelKey,
    };
  }

  /**
   * Produces a canonical Assets.d.ts GlyphManifestEntry.
   */
  toManifestEntry(idOrAlias) {
    const glyph = this.getGlyph(idOrAlias, { warnOnMissing: false });
    if (!glyph) return null;
    return {
      id: glyph.id,
      semantic: glyph.semantic,
      category: glyph.category,
      viewBox: glyph.viewBox,
      source: glyph.source,
      spriteSymbolId: glyph.spriteSymbolId,
      labelKey: glyph.labelKey,
      aliases: [...glyph.aliases],
      revision: glyph.revision,
    };
  }

  /**
   * Exports a canonical Assets.d.ts IconManifest object for all registered Track 1 SVG glyphs.
   */
  exportIconManifest() {
    const glyphs = {};
    for (const g of this._glyphs.values()) {
      glyphs[g.id] = this.toManifestEntry(g.id);
    }
    return {
      version: 1,
      contractVersion: CONTRACT_VERSION,
      glyphs,
      assets: {},
      pages: {},
    };
  }

  /**
   * Renders the clean standalone SVG file source for art/glyphs/svg/<id>.svg.
   */
  renderStandaloneSvgFile(idOrAlias) {
    const glyph = this.getGlyph(idOrAlias, { strict: true });
    const vb = glyph.viewBox;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}" ` +
      `fill="none" stroke="currentColor" stroke-width="${glyph.strokeWidth}" ` +
      `stroke-linecap="${glyph.strokeLinecap}" stroke-linejoin="${glyph.strokeLinejoin}">` +
      `${glyph.bodySvg}</svg>\n`
    );
  }

  /**
   * Renders an SVG glyph instance (by default via <svg><use href="#cc-glyph-..."/></svg>
   * referencing the shared hidden sprite sheet, or inline when opts.inline === true).
   */
  renderGlyphSvg(idOrAlias, opts = {}) {
    const glyph = this.getGlyph(idOrAlias, {
      strict: opts.strict === true,
      warnOnMissing: opts.warnOnMissing !== false,
    });

    const isMissing = glyph === null;
    const vb = glyph ? glyph.viewBox : 24;
    const size = Math.max(12, Math.round(Number(opts.size ?? opts.sizePx) || vb));
    const sw = opts.strokeWidth && ALLOWED_STROKE_WIDTHS.has(Number(opts.strokeWidth))
      ? Number(opts.strokeWidth)
      : (glyph ? glyph.strokeWidth : 1.5);
    const cap = glyph ? glyph.strokeLinecap : 'round';
    const join = glyph ? glyph.strokeLinejoin : 'round';
    const symbolId = glyph ? glyph.spriteSymbolId : DIAGNOSTIC_MISSING_SYMBOL_ID;
    const canonicalId = glyph ? glyph.id : 'diagnostic.missing';

    const classTokens = ['cc-glyph', `cc-glyph-${vb}`];
    if (isMissing) classTokens.push('cc-glyph-missing');
    if (opts.className) classTokens.push(String(opts.className).trim());
    if (opts.extraClass) classTokens.push(String(opts.extraClass).trim());
    const classAttr = escapeAttr(classTokens.filter(Boolean).join(' '));

    const strokeColor = opts.color ? escapeAttr(opts.color) : 'currentColor';
    const vectorEffect = opts.nonScalingStroke === true ? ' vector-effect="non-scaling-stroke"' : '';

    let a11yAttrs = ' aria-hidden="true" focusable="false"';
    if (opts.ariaLabel) {
      a11yAttrs = ` role="img" aria-label="${escapeAttr(opts.ariaLabel)}" focusable="false"`;
    }
    const titleAttr = opts.title ? ` title="${escapeAttr(opts.title)}"` : '';

    let dataAttrStr = ` data-glyph-id="${escapeAttr(canonicalId)}"`;
    if (isMissing) {
      dataAttrStr += ` data-glyph-missing="true" data-requested-glyph="${escapeAttr(idOrAlias)}"`;
    }
    if (opts.dataAttrs && typeof opts.dataAttrs === 'object') {
      for (const [k, v] of Object.entries(opts.dataAttrs)) {
        if (v !== undefined && v !== null && /^[a-z0-9_-]+$/i.test(k)) {
          dataAttrStr += ` data-${k}="${escapeAttr(v)}"`;
        }
      }
    }

    const useInline = opts.inline === true || opts.useSprite === false;
    if (!useInline && opts.autoMountSprite !== false) {
      this.spriteSheet.mount();
    }

    let innerContent = useInline
      ? (glyph ? glyph.bodySvg : DIAGNOSTIC_MISSING_BODY_SVG)
      : `<use href="#${symbolId}"/>`;

    if (useInline && opts.color && strokeColor !== 'currentColor') {
      innerContent = innerContent.replace(/currentColor/g, strokeColor);
    }

    const styleAttr = opts.style
      ? ` style="${escapeAttr(opts.style)}"`
      : ` style="width:${size}px;height:${size}px;vertical-align:middle;flex-shrink:0;"`;

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}" ` +
      `width="${size}" height="${size}" class="${classAttr}" ` +
      `fill="none" stroke="${strokeColor}" stroke-width="${sw}" ` +
      `stroke-linecap="${cap}" stroke-linejoin="${join}"` +
      `${vectorEffect}${a11yAttrs}${titleAttr}${dataAttrStr}${styleAttr}>` +
      `${innerContent}</svg>`
    );
  }

  /**
   * Produces a pure-vector data:image/svg+xml;utf8,... URI (zero bitmap rasterization).
   */
  renderGlyphDataUrl(idOrAlias, opts = {}) {
    const svg = this.renderGlyphSvg(idOrAlias, {
      ...opts,
      inline: true,
      color: opts.color || '#e5d3a1',
      autoMountSprite: false,
    });
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
}

export default GlyphRegistry;
