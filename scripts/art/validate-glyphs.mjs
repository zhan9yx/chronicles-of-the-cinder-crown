#!/usr/bin/env node
/**
 * @file scripts/art/validate-glyphs.mjs
 * WP-04-04 Static SVG Heraldic Glyph Validator & Multi-Size Contact Sheet Generator.
 *
 * Validates all registered Track 1 SVG glyphs and art/glyphs/** artifacts against:
 *   1. viewBox strictly "0 0 24 24" or "0 0 32 32"
 *   2. stroke-width strictly 1.5 or 2 (stroke-linecap in "round" | "square")
 *   3. Safe padding bounds (2px -> [2..22] for 24x24; 3px -> [3..29] for 32x32),
 *      including half-stroke expansion
 *   4. Color channel count <= 2 (currentColor primary + optional single semantic opacity tier)
 *   5. Zero forbidden elements/attributes (<filter>, <feGaussianBlur>, <linearGradient>,
 *      <radialGradient>, <image>, <script>, <foreignObject>, inline on*= handlers, external URLs)
 *   6. Path/silhouette uniqueness across all core glyphs (zero duplicate-path clones)
 *   7. Zero Unicode emoji and zero spaced middle-dots via validateTextHygiene
 *   8. Generates and verifies art/glyphs/manifest.json, art/glyphs/sprite.svg,
 *      art/glyphs/svg/*.svg, art/glyphs/contact-sheet.svg, and art/glyphs/contact-sheet.html
 *      featuring side-by-side 16px / 20px / 24px / 32px previews for every glyph.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../src/contracts/validators.js';
import {
  GLOBAL_GLYPH_REGISTRY,
  GLOBAL_GLYPH_SPRITE_SHEET,
  HERALDIC_GLYPH_CATEGORIES,
} from '../../src/ui/glyphs/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
export const PREVIEW_SIZES_PX = Object.freeze([16, 20, 24, 32]);
export const MIN_REQUIRED_GLYPH_COUNT = 96;

const FORBIDDEN_TAG_PATTERNS = Object.freeze([
  { code: 'FORBIDDEN_FILTER_TAG', regex: /<\s*filter\b/i, label: '<filter>' },
  { code: 'FORBIDDEN_BLUR_TAG', regex: /<\s*feGaussianBlur\b/i, label: '<feGaussianBlur>' },
  { code: 'FORBIDDEN_DROP_SHADOW_TAG', regex: /<\s*feDropShadow\b/i, label: '<feDropShadow>' },
  { code: 'FORBIDDEN_LINEAR_GRADIENT', regex: /<\s*linearGradient\b/i, label: '<linearGradient>' },
  { code: 'FORBIDDEN_RADIAL_GRADIENT', regex: /<\s*radialGradient\b/i, label: '<radialGradient>' },
  { code: 'FORBIDDEN_IMAGE_TAG', regex: /<\s*image\b/i, label: '<image>' },
  { code: 'FORBIDDEN_SCRIPT_TAG', regex: /<\s*script\b/i, label: '<script>' },
  { code: 'FORBIDDEN_FOREIGN_OBJECT', regex: /<\s*foreignObject\b/i, label: '<foreignObject>' },
  { code: 'FORBIDDEN_INLINE_EVENT', regex: /\bon[a-z]+\s*=/i, label: 'inline on*= handler' },
  { code: 'FORBIDDEN_EMBEDDED_RASTER', regex: /data:image\/(?:png|jpeg|jpg|webp|gif)/i, label: 'embedded raster data URI' },
  { code: 'FORBIDDEN_EXTERNAL_URL', regex: /\bhttps?:\/\/(?!www\.w3\.org\/2000\/svg)/i, label: 'external URL reference' },
]);

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getAttr(tagStr, attrName) {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*["']([^"']*)["']`, 'i');
  const m = tagStr.match(re);
  return m ? m[1].trim() : null;
}

/**
 * Parses an SVG path `d` attribute and expands bounds with all control/endpoint/arc coordinates.
 */
function accumulatePathBounds(d, bounds) {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g);
  if (!tokens) return;

  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let startX = 0;
  let startY = 0;

  const mark = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < bounds.minX) bounds.minX = x;
    if (x > bounds.maxX) bounds.maxX = x;
    if (y < bounds.minY) bounds.minY = y;
    if (y > bounds.maxY) bounds.maxY = y;
    bounds.pointCount += 1;
  };

  const nextNum = () => Number(tokens[i++]);
  const hasNum = () => i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i]);

  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) {
      cmd = tokens[i++];
    }
    const isRel = cmd === cmd.toLowerCase();
    const upper = cmd.toUpperCase();

    if (upper === 'Z') {
      cx = startX;
      cy = startY;
      continue;
    }

    if (upper === 'M') {
      let first = true;
      while (hasNum()) {
        const x = nextNum() + (isRel ? cx : 0);
        const y = nextNum() + (isRel ? cy : 0);
        cx = x;
        cy = y;
        if (first) {
          startX = x;
          startY = y;
          first = false;
        }
        mark(x, y);
      }
    } else if (upper === 'L' || upper === 'T') {
      while (hasNum()) {
        const x = nextNum() + (isRel ? cx : 0);
        const y = nextNum() + (isRel ? cy : 0);
        cx = x;
        cy = y;
        mark(x, y);
      }
    } else if (upper === 'H') {
      while (hasNum()) {
        const x = nextNum() + (isRel ? cx : 0);
        cx = x;
        mark(cx, cy);
      }
    } else if (upper === 'V') {
      while (hasNum()) {
        const y = nextNum() + (isRel ? cy : 0);
        cy = y;
        mark(cx, cy);
      }
    } else if (upper === 'C') {
      while (hasNum()) {
        const x1 = nextNum() + (isRel ? cx : 0);
        const y1 = nextNum() + (isRel ? cy : 0);
        const x2 = nextNum() + (isRel ? cx : 0);
        const y2 = nextNum() + (isRel ? cy : 0);
        const x = nextNum() + (isRel ? cx : 0);
        const y = nextNum() + (isRel ? cy : 0);
        // Sample cubic Bezier along t in [0..1] for tight true curve bounds
        for (let s = 1; s <= 8; s += 1) {
          const t = s / 8;
          const mt = 1 - t;
          const bx = mt * mt * mt * cx + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x;
          const by = mt * mt * mt * cy + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y;
          mark(bx, by);
        }
        cx = x;
        cy = y;
      }
    } else if (upper === 'S' || upper === 'Q') {
      while (hasNum()) {
        const x1 = nextNum() + (isRel ? cx : 0);
        const y1 = nextNum() + (isRel ? cy : 0);
        const x = nextNum() + (isRel ? cx : 0);
        const y = nextNum() + (isRel ? cy : 0);
        for (let s = 1; s <= 8; s += 1) {
          const t = s / 8;
          const mt = 1 - t;
          const bx = mt * mt * cx + 2 * mt * t * x1 + t * t * x;
          const by = mt * mt * cy + 2 * mt * t * y1 + t * t * y;
          mark(bx, by);
        }
        cx = x;
        cy = y;
      }
    } else if (upper === 'A') {
      while (hasNum()) {
        const rx = Math.abs(nextNum());
        const ry = Math.abs(nextNum());
        const xAxisRotation = nextNum();
        const largeArcFlag = nextNum();
        const sweepFlag = nextNum();
        const x = nextNum() + (isRel ? cx : 0);
        const y = nextNum() + (isRel ? cy : 0);
        // Exact SVG endpoint-to-center arc parameterization for true arc bounds
        sampleSvgArcBounds(cx, cy, rx, ry, xAxisRotation, largeArcFlag, sweepFlag, x, y, mark);
        cx = x;
        cy = y;
      }
    } else {
      break;
    }
  }
}

function sampleSvgArcBounds(x1, y1, rxIn, ryIn, phiDeg, fa, fsFlag, x2, y2, markFn) {
  markFn(x1, y1);
  markFn(x2, y2);
  if (rxIn <= 1e-6 || ryIn <= 1e-6 || (Math.abs(x1 - x2) < 1e-7 && Math.abs(y1 - y2) < 1e-7)) {
    return;
  }
  let rx = rxIn;
  let ry = ryIn;
  const phi = (phiDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);

  const dx2 = (x1 - x2) * 0.5;
  const dy2 = (y1 - y2) * 0.5;
  const x1p = cosPhi * dx2 + sinPhi * dy2;
  const y1p = -sinPhi * dx2 + cosPhi * dy2;

  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
  }

  const rxSq = rx * rx;
  const rySq = ry * ry;
  const x1pSq = x1p * x1p;
  const y1pSq = y1p * y1p;

  const num = Math.max(0, rxSq * rySq - rxSq * y1pSq - rySq * x1pSq);
  const den = rxSq * y1pSq + rySq * x1pSq;
  const coef = (fa === fsFlag ? -1 : 1) * (den > 1e-12 ? Math.sqrt(num / den) : 0);
  const cxp = coef * ((rx * y1p) / ry);
  const cyp = coef * (-(ry * x1p) / rx);

  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) * 0.5;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) * 0.5;

  const vecAngle = (ux, uy, vx, vy) => {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    const ang = Math.acos( Math.max(-1, Math.min(1, dot / (len || 1))) );
    return ux * vy - uy * vx < 0 ? -ang : ang;
  };

  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;

  const theta1 = vecAngle(1, 0, ux, uy);
  let dTheta = vecAngle(ux, uy, vx, vy);
  if (!fsFlag && dTheta > 0) dTheta -= Math.PI * 2;
  if (fsFlag && dTheta < 0) dTheta += Math.PI * 2;

  const steps = 16;
  for (let s = 1; s < steps; s += 1) {
    const ang = theta1 + (dTheta * s) / steps;
    const px = rx * Math.cos(ang);
    const py = ry * Math.sin(ang);
    markFn(cx + cosPhi * px - sinPhi * py, cy + sinPhi * px + cosPhi * py);
  }
}

/**
 * Extracts exact geometric centerline bounds across all SVG shapes inside markup.
 */
export function parseSvgGeometryBounds(svgMarkup) {
  const bounds = {
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity,
    pointCount: 0,
  };

  const mark = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < bounds.minX) bounds.minX = x;
    if (x > bounds.maxX) bounds.maxX = x;
    if (y < bounds.minY) bounds.minY = y;
    if (y > bounds.maxY) bounds.maxY = y;
    bounds.pointCount += 1;
  };

  const tagRegex = /<\s*(path|circle|rect|line|polygon|polyline)\b([^>]*)>/gi;
  let match;
  while ((match = tagRegex.exec(svgMarkup)) !== null) {
    const tag = match[1].toLowerCase();
    const attrs = match[2];
    if (tag === 'path') {
      const d = getAttr(attrs, 'd');
      if (d) accumulatePathBounds(d, bounds);
    } else if (tag === 'circle') {
      const cx = Number(getAttr(attrs, 'cx') ?? 0);
      const cy = Number(getAttr(attrs, 'cy') ?? 0);
      const r = Math.abs(Number(getAttr(attrs, 'r') ?? 0));
      mark(cx - r, cy - r);
      mark(cx + r, cy + r);
    } else if (tag === 'rect') {
      const x = Number(getAttr(attrs, 'x') ?? 0);
      const y = Number(getAttr(attrs, 'y') ?? 0);
      const w = Number(getAttr(attrs, 'width') ?? 0);
      const h = Number(getAttr(attrs, 'height') ?? 0);
      mark(x, y);
      mark(x + w, y + h);
    } else if (tag === 'line') {
      mark(Number(getAttr(attrs, 'x1') ?? 0), Number(getAttr(attrs, 'y1') ?? 0));
      mark(Number(getAttr(attrs, 'x2') ?? 0), Number(getAttr(attrs, 'y2') ?? 0));
    } else if (tag === 'polygon' || tag === 'polyline') {
      const pts = getAttr(attrs, 'points') || '';
      const nums = pts.match(/[-+]?(?:\d+\.?\d*|\.\d+)/g) || [];
      for (let k = 0; k + 1 < nums.length; k += 2) {
        mark(Number(nums[k]), Number(nums[k + 1]));
      }
    }
  }

  return bounds;
}

/**
 * Counts distinct color/opacity paint channels used inside an SVG glyph.
 */
export function countSvgColorChannels(svgMarkup) {
  const channels = new Set();
  const tagRegex = /<\s*[a-zA-Z0-9]+\b([^>]*)>/g;
  let m;
  while ((m = tagRegex.exec(svgMarkup)) !== null) {
    const attrs = m[1];
    const stroke = getAttr(attrs, 'stroke');
    const strokeOp = getAttr(attrs, 'stroke-opacity') || '1';
    if (stroke && stroke.toLowerCase() !== 'none') {
      channels.add(`${stroke.toLowerCase()}@${strokeOp}`);
    }
    const fill = getAttr(attrs, 'fill');
    const fillOp = getAttr(attrs, 'fill-opacity') || '1';
    if (fill && fill.toLowerCase() !== 'none') {
      channels.add(`${fill.toLowerCase()}@${fillOp}`);
    }
  }
  return channels;
}

/**
 * Extracts a canonical normalized geometry signature to detect duplicate/copied glyph paths.
 */
export function computeGlyphGeometrySignature(bodySvg) {
  const shapes = [];
  const tagRegex = /<\s*(path|circle|rect|line|polygon|polyline)\b([^>]*)>/gi;
  let m;
  while ((m = tagRegex.exec(bodySvg)) !== null) {
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    if (tag === 'path') {
      shapes.push(`path:${(getAttr(attrs, 'd') || '').replace(/\s+/g, '')}`);
    } else if (tag === 'circle') {
      shapes.push(`circle:${getAttr(attrs, 'cx')},${getAttr(attrs, 'cy')},${getAttr(attrs, 'r')}`);
    } else if (tag === 'rect') {
      shapes.push(`rect:${getAttr(attrs, 'x')},${getAttr(attrs, 'y')},${getAttr(attrs, 'width')},${getAttr(attrs, 'height')}`);
    } else if (tag === 'line') {
      shapes.push(`line:${getAttr(attrs, 'x1')},${getAttr(attrs, 'y1')},${getAttr(attrs, 'x2')},${getAttr(attrs, 'y2')}`);
    } else {
      shapes.push(`${tag}:${(getAttr(attrs, 'points') || '').replace(/\s+/g, '')}`);
    }
  }
  return Array.from(new Set(shapes)).sort().join('|');
}

/**
 * Validates a single standalone SVG glyph string against all Track 1 WP-04-04 rules.
 */
export function validateSingleGlyphSvg(svgSource, glyphId = 'glyph') {
  const errors = [];

  const hygiene = validateTextHygiene(svgSource, glyphId);
  if (!hygiene.ok) {
    errors.push(...hygiene.errors);
  }

  for (const rule of FORBIDDEN_TAG_PATTERNS) {
    if (rule.regex.test(svgSource)) {
      errors.push({
        path: glyphId,
        code: rule.code,
        message: `Forbidden ${rule.label} detected in ${glyphId}`,
      });
    }
  }

  const rootMatch = svgSource.match(/<\s*svg\b([^>]*)>/i);
  if (!rootMatch) {
    errors.push({ path: glyphId, code: 'MISSING_SVG_ROOT', message: 'Missing <svg> root element' });
    return { ok: false, errors };
  }

  const rootAttrs = rootMatch[1];
  const viewBoxStr = getAttr(rootAttrs, 'viewBox');
  if (viewBoxStr !== '0 0 24 24' && viewBoxStr !== '0 0 32 32') {
    errors.push({
      path: `${glyphId}.viewBox`,
      code: 'INVALID_VIEWBOX',
      message: `viewBox must be "0 0 24 24" or "0 0 32 32", received ${JSON.stringify(viewBoxStr)}`,
    });
  }
  const vbDim = viewBoxStr === '0 0 32 32' ? 32 : 24;
  const safePad = vbDim === 32 ? 3 : 2;

  const swStr = getAttr(rootAttrs, 'stroke-width');
  const sw = Number(swStr);
  if (sw !== 1.5 && sw !== 2) {
    errors.push({
      path: `${glyphId}.stroke-width`,
      code: 'INVALID_STROKE_WIDTH',
      message: `stroke-width must be 1.5 or 2, received ${JSON.stringify(swStr)}`,
    });
  }

  const linecap = getAttr(rootAttrs, 'stroke-linecap');
  if (linecap && linecap !== 'round' && linecap !== 'square') {
    errors.push({
      path: `${glyphId}.stroke-linecap`,
      code: 'INVALID_STROKE_LINECAP',
      message: `stroke-linecap must be "round" or "square", received ${JSON.stringify(linecap)}`,
    });
  }

  const channels = countSvgColorChannels(svgSource);
  if (channels.size === 0 || channels.size > 2) {
    errors.push({
      path: `${glyphId}.colors`,
      code: 'EXCESS_COLOR_CHANNELS',
      message: `Glyph must use 1 or 2 color/opacity channels, found ${channels.size}`,
    });
  }

  const bounds = parseSvgGeometryBounds(svgSource);
  if (bounds.pointCount === 0) {
    errors.push({
      path: `${glyphId}.geometry`,
      code: 'EMPTY_GEOMETRY',
      message: 'Glyph contains zero drawable SVG geometry primitives',
    });
  } else {
    const halfStroke = Number.isFinite(sw) ? sw * 0.5 : 0.75;
    const outerMinX = bounds.minX - halfStroke;
    const outerMinY = bounds.minY - halfStroke;
    const outerMaxX = bounds.maxX + halfStroke;
    const outerMaxY = bounds.maxY + halfStroke;
    const minAllowed = safePad - 1e-3;
    const maxAllowed = vbDim - safePad + 1e-3;

    if (
      outerMinX < minAllowed ||
      outerMinY < minAllowed ||
      outerMaxX > maxAllowed ||
      outerMaxY > maxAllowed
    ) {
      errors.push({
        path: `${glyphId}.bounds`,
        code: 'SAFE_PADDING_VIOLATION',
        message: `Stroke-expanded bounds [${outerMinX.toFixed(2)}, ${outerMinY.toFixed(2)}, ${outerMaxX.toFixed(2)}, ${outerMaxY.toFixed(2)}] exceed [${safePad}, ${vbDim - safePad}] safe area`,
      });
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    bounds,
    colorChannelCount: channels.size,
  };
}

/**
 * Generates the static 16px / 20px / 24px / 32px multi-size review contact sheet HTML.
 */
export function generateContactSheetHtml(registry = GLOBAL_GLYPH_REGISTRY) {
  const glyphs = registry.listGlyphs();
  const spriteSvg = registry.spriteSheet.renderSpriteSheetSvg();

  const sectionsHtml = HERALDIC_GLYPH_CATEGORIES.map((category) => {
    const group = glyphs.filter((g) => g.category === category);
    if (group.length === 0) return '';

    const cardsHtml = group
      .map((g) => {
        const sizePreviews = PREVIEW_SIZES_PX.map(
          (px) =>
            `<div class="size-slot" data-preview-size="${px}">` +
            `<div class="icon-frame" style="width:${px}px;height:${px}px;">` +
            `<svg viewBox="0 0 ${g.viewBox} ${g.viewBox}" width="${px}" height="${px}" ` +
            `fill="none" stroke="currentColor" stroke-width="${g.strokeWidth}" ` +
            `stroke-linecap="${g.strokeLinecap}" stroke-linejoin="${g.strokeLinejoin}" aria-hidden="true">` +
            `<use href="#${g.spriteSymbolId}"/></svg></div>` +
            `<span class="size-label">${px}px</span></div>`
        ).join('');

        return (
          `<article class="glyph-card" data-glyph-card="${escapeHtml(g.id)}" data-category="${escapeHtml(g.category)}">` +
          `<header class="card-head">` +
          `<code class="glyph-id">${escapeHtml(g.id)}</code>` +
          `<span class="glyph-spec">${g.viewBox}x${g.viewBox} | sw=${g.strokeWidth}</span>` +
          `</header>` +
          `<div class="glyph-name">${escapeHtml(g.nameZh)}</div>` +
          `<div class="size-row">${sizePreviews}</div>` +
          `</article>`
        );
      })
      .join('\n');

    return (
      `<section class="category-section" data-category-section="${escapeHtml(category)}">` +
      `<h2>${escapeHtml(category)} (${group.length})</h2>` +
      `<div class="glyph-grid">\n${cardsHtml}\n</div>` +
      `</section>`
    );
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>Chronicles of the Cinder Crown - Track 1 Heraldic SVG Glyph Contact Sheet (16/20/24/32px)</title>
  <style>
    :root {
      --bg-page: #0d1017;
      --bg-card: #151a24;
      --border-gold: #5d4a28;
      --ink-gold: #e6d3a3;
      --ink-muted: #9aa3b2;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 32px;
      background: var(--bg-page);
      color: var(--ink-gold);
      font-family: system-ui, -apple-system, sans-serif;
    }
    header.page-header {
      border-bottom: 1px solid var(--border-gold);
      padding-bottom: 16px;
      margin-bottom: 24px;
    }
    h1 { margin: 0 0 8px 0; font-size: 20px; letter-spacing: 0.04em; }
    p.meta { margin: 0; font-size: 13px; color: var(--ink-muted); }
    section.category-section { margin-bottom: 32px; }
    section.category-section h2 {
      font-size: 15px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      border-left: 3px solid var(--ink-gold);
      padding-left: 10px;
      margin: 0 0 12px 0;
    }
    .glyph-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 12px;
    }
    .glyph-card {
      background: var(--bg-card);
      border: 1px solid var(--border-gold);
      border-radius: 6px;
      padding: 12px;
    }
    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }
    .glyph-id { font-size: 12px; color: #f6e7c1; }
    .glyph-spec { font-size: 11px; color: var(--ink-muted); }
    .glyph-name { font-size: 12px; color: var(--ink-muted); margin-bottom: 10px; }
    .size-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 10px;
      padding-top: 8px;
      border-top: 1px solid rgba(230, 211, 163, 0.14);
    }
    .size-slot {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .icon-frame {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--ink-gold);
    }
    .size-label { font-size: 10px; color: var(--ink-muted); }
  </style>
</head>
<body>
  ${spriteSvg}
  <header class="page-header">
    <h1>Track 1 Heraldic &amp; UI Semantic SVG Glyph Contact Sheet</h1>
    <p class="meta">Total Registered Glyphs: ${glyphs.length} | Scales: 16px / 20px / 24px / 32px | ViewBoxes: 24x24 (sw 1.5) &amp; 32x32 (sw 2)</p>
  </header>
  ${sectionsHtml}
</body>
</html>
`;
}

/**
 * Generates a pure vector SVG contact sheet displaying all registered glyphs at 16/20/24/32px.
 */
export function generateContactSheetSvg(registry = GLOBAL_GLYPH_REGISTRY) {
  const glyphs = registry.listGlyphs();
  const cols = 4;
  const cellW = 230;
  const cellH = 74;
  const rows = Math.ceil(glyphs.length / cols);
  const totalW = cols * cellW + 32;
  const totalH = rows * cellH + 56;

  const symbols = registry.spriteSheet.renderSymbolsInnerMarkup();
  const cells = glyphs.map((g, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = 16 + col * cellW;
    const oy = 44 + row * cellH;
    const offsets = [12, 42, 78, 120];
    const uses = PREVIEW_SIZES_PX.map(
      (px, sIdx) =>
        `<svg x="${ox + offsets[sIdx]}" y="${oy + 22 + (32 - px)}" width="${px}" height="${px}" ` +
        `viewBox="0 0 ${g.viewBox} ${g.viewBox}" fill="none" stroke="#e6d3a3" stroke-width="${g.strokeWidth}" ` +
        `stroke-linecap="${g.strokeLinecap}" stroke-linejoin="${g.strokeLinejoin}">` +
        `<use href="#${g.spriteSymbolId}"/></svg>`
    ).join('');
    return (
      `<g data-sheet-glyph="${escapeHtml(g.id)}">` +
      `<rect x="${ox}" y="${oy}" width="${cellW - 10}" height="${cellH - 8}" rx="4" fill="#151a24" stroke="#5d4a28" stroke-width="1"/>` +
      `<text x="${ox + 10}" y="${oy + 15}" fill="#e6d3a3" font-family="monospace" font-size="10">${escapeHtml(g.id)}</text>` +
      `${uses}</g>`
    );
  });

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}">` +
    `<defs>${symbols}</defs>` +
    `<rect x="0" y="0" width="${totalW}" height="${totalH}" fill="#0d1017"/>` +
    `<text x="16" y="26" fill="#e6d3a3" font-family="sans-serif" font-size="14">Track 1 Heraldic SVG Glyphs (${glyphs.length}) - 16px / 20px / 24px / 32px</text>` +
    `${cells.join('')}</svg>\n`
  );
}

/**
 * Materializes art/glyphs/{manifest.json, sprite.svg, contact-sheet.html, contact-sheet.svg, svg/*.svg}.
 */
export function writeGlyphArtifacts(repoRoot = DEFAULT_REPO_ROOT, registry = GLOBAL_GLYPH_REGISTRY) {
  const artDir = path.join(repoRoot, 'art', 'glyphs');
  const svgDir = path.join(artDir, 'svg');
  fs.mkdirSync(svgDir, { recursive: true });

  const glyphs = registry.listGlyphs();
  for (const g of glyphs) {
    const svgContent = registry.renderStandaloneSvgFile(g.id);
    fs.writeFileSync(path.join(repoRoot, g.source), svgContent, 'utf8');
  }

  const manifest = registry.exportIconManifest();
  fs.writeFileSync(path.join(artDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  fs.writeFileSync(path.join(artDir, 'sprite.svg'), `${GLOBAL_GLYPH_SPRITE_SHEET.renderSpriteSheetSvg()}\n`, 'utf8');
  fs.writeFileSync(path.join(artDir, 'contact-sheet.html'), generateContactSheetHtml(registry), 'utf8');
  fs.writeFileSync(path.join(artDir, 'contact-sheet.svg'), generateContactSheetSvg(registry), 'utf8');
}

/**
 * Runs complete validation across the in-memory GlyphRegistry and on-disk art/glyphs/** files.
 */
export function validateGlyphCatalogAndArtifacts(options = {}) {
  const repoRoot = path.resolve(options.root || DEFAULT_REPO_ROOT);
  const registry = options.registry || GLOBAL_GLYPH_REGISTRY;
  const errors = [];

  const glyphs = registry.listGlyphs();
  if (glyphs.length < MIN_REQUIRED_GLYPH_COUNT) {
    errors.push({
      path: 'GlyphRegistry',
      code: 'INSUFFICIENT_GLYPH_COUNT',
      message: `Expected >= ${MIN_REQUIRED_GLYPH_COUNT} core glyphs, found ${glyphs.length}`,
    });
  }

  const seenIds = new Set();
  const seenSignatures = new Map();

  for (const g of glyphs) {
    if (seenIds.has(g.id)) {
      errors.push({ path: g.id, code: 'DUPLICATE_ID', message: `Duplicate glyph id "${g.id}"` });
    }
    seenIds.add(g.id);

    const metaHygiene = validateTextHygiene(
      { id: g.id, semantic: g.semantic, nameZh: g.nameZh, category: g.category, aliases: g.aliases },
      g.id
    );
    if (!metaHygiene.ok) errors.push(...metaHygiene.errors);

    const standaloneSvg = registry.renderStandaloneSvgFile(g.id);
    const singleCheck = validateSingleGlyphSvg(standaloneSvg, g.id);
    if (!singleCheck.ok) {
      errors.push(...singleCheck.errors);
    }

    const sig = computeGlyphGeometrySignature(g.bodySvg);
    if (seenSignatures.has(sig)) {
      errors.push({
        path: g.id,
        code: 'DUPLICATE_GLYPH_SILHOUETTE',
        message: `Glyph "${g.id}" shares identical path geometry with "${seenSignatures.get(sig)}"`,
      });
    } else {
      seenSignatures.set(sig, g.id);
    }

    const diskSvgPath = path.join(repoRoot, g.source);
    if (!fs.existsSync(diskSvgPath)) {
      errors.push({
        path: g.source,
        code: 'MISSING_SVG_FILE',
        message: `Missing standalone SVG file on disk: ${g.source}`,
      });
    } else {
      const diskSvg = fs.readFileSync(diskSvgPath, 'utf8');
      const diskCheck = validateSingleGlyphSvg(diskSvg, g.source);
      if (!diskCheck.ok) errors.push(...diskCheck.errors);
    }
  }

  // Verify manifest.json, contact-sheet.html, and contact-sheet.svg
  const manifestPath = path.join(repoRoot, 'art/glyphs/manifest.json');
  const htmlSheetPath = path.join(repoRoot, 'art/glyphs/contact-sheet.html');
  const svgSheetPath = path.join(repoRoot, 'art/glyphs/contact-sheet.svg');

  if (!fs.existsSync(manifestPath)) {
    errors.push({ path: 'art/glyphs/manifest.json', code: 'MISSING_MANIFEST', message: 'Missing art/glyphs/manifest.json' });
  } else {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (manifest.contractVersion !== 1 || Object.keys(manifest.glyphs || {}).length !== glyphs.length) {
      errors.push({
        path: 'art/glyphs/manifest.json',
        code: 'MANIFEST_DRIFT',
        message: 'art/glyphs/manifest.json count or contractVersion mismatch',
      });
    }
  }

  if (!fs.existsSync(htmlSheetPath)) {
    errors.push({ path: 'art/glyphs/contact-sheet.html', code: 'MISSING_CONTACT_SHEET_HTML', message: 'Missing art/glyphs/contact-sheet.html' });
  } else {
    const html = fs.readFileSync(htmlSheetPath, 'utf8');
    const htmlHygiene = validateTextHygiene(html, 'art/glyphs/contact-sheet.html');
    if (!htmlHygiene.ok) errors.push(...htmlHygiene.errors);

    for (const px of PREVIEW_SIZES_PX) {
      if (!html.includes(`data-preview-size="${px}"`)) {
        errors.push({
          path: 'art/glyphs/contact-sheet.html',
          code: 'MISSING_PREVIEW_SIZE',
          message: `Contact sheet missing ${px}px preview size slot`,
        });
      }
    }
    for (const g of glyphs) {
      if (!html.includes(`data-glyph-card="${g.id}"`)) {
        errors.push({
          path: 'art/glyphs/contact-sheet.html',
          code: 'MISSING_GLYPH_IN_SHEET',
          message: `Contact sheet missing glyph card for "${g.id}"`,
        });
      }
    }
  }

  if (!fs.existsSync(svgSheetPath)) {
    errors.push({ path: 'art/glyphs/contact-sheet.svg', code: 'MISSING_CONTACT_SHEET_SVG', message: 'Missing art/glyphs/contact-sheet.svg' });
  } else {
    const svgSheet = fs.readFileSync(svgSheetPath, 'utf8');
    const svgSheetHygiene = validateTextHygiene(svgSheet, 'art/glyphs/contact-sheet.svg');
    if (!svgSheetHygiene.ok) errors.push(...svgSheetHygiene.errors);
  }

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      glyphCount: glyphs.length,
      uniqueSilhouettes: seenSignatures.size,
      categoriesCovered: new Set(glyphs.map((g) => g.category)).size,
      previewSizesPx: [...PREVIEW_SIZES_PX],
    },
  };
}

function main() {
  const argv = process.argv.slice(2);
  let repoRoot = DEFAULT_REPO_ROOT;
  let checkOnly = false;
  let jsonOutput = false;

  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root' && argv[i + 1]) {
      repoRoot = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === '--check-only') {
      checkOnly = true;
    } else if (argv[i] === '--json') {
      jsonOutput = true;
    }
  }

  if (!checkOnly) {
    writeGlyphArtifacts(repoRoot, GLOBAL_GLYPH_REGISTRY);
  }

  const res = validateGlyphCatalogAndArtifacts({ root: repoRoot });
  if (jsonOutput) {
    process.stdout.write(`${JSON.stringify(res, null, 2)}\n`);
  } else if (res.ok) {
    console.log(
      `[validate-glyphs] PASS: ${res.stats.glyphCount} SVG heraldic glyphs verified ` +
        `(${res.stats.uniqueSilhouettes} unique silhouettes across ${res.stats.categoriesCovered} categories; ` +
        `16/20/24/32px contact sheets ready in art/glyphs/).`
    );
  } else {
    console.error(`[validate-glyphs] FAIL: ${res.errors.length} error(s):`);
    for (const err of res.errors) {
      console.error(`  - [${err.code}] ${err.path}: ${err.message}`);
    }
  }

  process.exit(res.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
