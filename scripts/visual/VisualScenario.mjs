/**
 * @file scripts/visual/VisualScenario.mjs
 * WP-04-07 Deterministic 17-Scenario x Multi-Resolution Visual Capture & PNG Rasterizer.
 *
 * Capabilities:
 *   1. Captures any of the 17 canonical scenarios (00_title_menu .. 16_multiplayer_lobby_honest_state)
 *      across 1280x800, 1440x900, 1920x1080, HiDPI (devicePixelRatio: 2), and UI Scale (uiScale: 1.25).
 *   2. Exercises live MapDomainResolver (5 spatial domains + subterranean fog-of-war) and live
 *      PortraitProvider (deterministic lazy bust portrait synthesis) during capture.
 *   3. Produces deterministic RGBA framebuffers, SHA-256 unmasked/full pixel hashes, responsive
 *      widget layout digests, HUD coverage audits, and zero-dependency PNG encoding.
 *   4. Strictly zero Unicode emojis, zero spaced middle-dots, and zero CSS blur-filter usage.
 */

import crypto from 'node:crypto';
import zlib from 'node:zlib';
import {
  CANONICAL_VIEWPORT_MATRIX,
  VISUAL_SCENARIOS_17,
  VISUAL_SCENARIO_BY_ID,
  parseViewportConfig,
} from './scenarios.mjs';
import {
  MapDomainResolver,
  PortraitProvider,
} from '../../src/ui/maps/index.js';

function fnv1a32(str) {
  let h = 0x811c9dc5;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seedInt) {
  let a = seedInt >>> 0;
  return function nextRand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgbTuple(hex, fallback = [30, 26, 22]) {
  const s = String(hex || '').trim();
  const m = s.match(/^#?([0-9a-fA-F]{6})$/);
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

function packRgba32LittleEndian(r, g, b, a = 255) {
  return (
    ((a & 0xff) << 24) |
    ((b & 0xff) << 16) |
    ((g & 0xff) << 8) |
    (r & 0xff)
  ) >>> 0;
}

function fillRect32(u32, rasterW, rasterH, x, y, w, h, packedColor) {
  const x0 = Math.max(0, Math.min(rasterW, Math.round(x)));
  const y0 = Math.max(0, Math.min(rasterH, Math.round(y)));
  const x1 = Math.max(x0, Math.min(rasterW, Math.round(x + w)));
  const y1 = Math.max(y0, Math.min(rasterH, Math.round(y + h)));
  if (x1 <= x0 || y1 <= y0) return;
  for (let py = y0; py < y1; py += 1) {
    const rowStart = py * rasterW;
    u32.fill(packedColor, rowStart + x0, rowStart + x1);
  }
}

function strokeRect32(u32, rasterW, rasterH, x, y, w, h, thickness, packedColor) {
  const t = Math.max(1, Math.round(thickness));
  fillRect32(u32, rasterW, rasterH, x, y, w, t, packedColor);
  fillRect32(u32, rasterW, rasterH, x, y + h - t, w, t, packedColor);
  fillRect32(u32, rasterW, rasterH, x, y, t, h, packedColor);
  fillRect32(u32, rasterW, rasterH, x + w - t, y, t, h, packedColor);
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Resolves logical CSS widget rectangles and physical raster rectangles for a viewport.
 */
export function resolveScenarioWidgetLayout(scenario, viewport, options = {}) {
  const vpW = viewport.width;
  const vpH = viewport.height;
  const dpr = viewport.devicePixelRatio;
  const uiScale = viewport.uiScale;
  const rawWidgets = Array.isArray(options.overrideWidgets)
    ? options.overrideWidgets
    : scenario.widgets || [];
  const shiftSpec = options.uiShiftPx || null;

  const resolved = rawWidgets.map((spec) => {
    const scale = spec.scalable === false ? 1.0 : uiScale;
    const width = Math.round(spec.w * scale);
    const height = Math.round(spec.h * scale);
    const marginX = Math.round(spec.marginX ?? 16);
    const marginY = Math.round(spec.marginY ?? 16);
    const offsetX = Math.round((spec.offsetX ?? 0) * (spec.scalable === false ? 1.0 : Math.min(1.15, uiScale)));
    const offsetY = Math.round((spec.offsetY ?? 0) * (spec.scalable === false ? 1.0 : Math.min(1.15, uiScale)));

    let x = 0;
    let y = 0;
    switch (spec.anchor) {
      case 'top_left':
        x = marginX + offsetX;
        y = marginY + offsetY;
        break;
      case 'top_right':
        x = vpW - marginX - width + offsetX;
        y = marginY + offsetY;
        break;
      case 'top_center':
        x = Math.round((vpW - width) / 2) + offsetX;
        y = marginY + offsetY;
        break;
      case 'bottom_left':
        x = marginX + offsetX;
        y = vpH - marginY - height + offsetY;
        break;
      case 'bottom_right':
        x = vpW - marginX - width + offsetX;
        y = vpH - marginY - height + offsetY;
        break;
      case 'bottom_center':
        x = Math.round((vpW - width) / 2) + offsetX;
        y = vpH - marginY - height + offsetY;
        break;
      case 'right_center':
        x = vpW - marginX - width + offsetX;
        y = Math.round((vpH - height) / 2) + offsetY;
        break;
      case 'left_center':
        x = marginX + offsetX;
        y = Math.round((vpH - height) / 2) + offsetY;
        break;
      case 'center':
      default:
        x = Math.round((vpW - width) / 2) + offsetX;
        y = Math.round((vpH - height) / 2) + offsetY;
        break;
    }

    if (shiftSpec) {
      const matchesTarget = !shiftSpec.widgetId || shiftSpec.widgetId === spec.id;
      if (matchesTarget) {
        x += Math.round(Number(shiftSpec.dx) || 0);
        y += Math.round(Number(shiftSpec.dy) || 0);
      }
    }

    return {
      id: spec.id,
      anchor: spec.anchor,
      scalable: spec.scalable !== false,
      x,
      y,
      width,
      height,
      rasterRect: {
        x: Math.round(x * dpr),
        y: Math.round(y * dpr),
        width: Math.round(width * dpr),
        height: Math.round(height * dpr),
      },
    };
  });

  const outOfBoundsWidgets = [];
  for (const w of resolved) {
    if (w.x < 0 || w.y < 0 || w.x + w.width > vpW || w.y + w.height > vpH) {
      outOfBoundsWidgets.push(w.id);
    }
  }

  const widgetCollisions = [];
  for (let i = 0; i < resolved.length; i += 1) {
    for (let j = i + 1; j < resolved.length; j += 1) {
      if (rectsOverlap(resolved[i], resolved[j])) {
        widgetCollisions.push(`${resolved[i].id}<->${resolved[j].id}`);
      }
    }
  }

  const totalWidgetArea = resolved.reduce((acc, w) => acc + Math.max(0, w.width * w.height), 0);
  const hudCoverageRatio = Number((totalWidgetArea / (vpW * vpH)).toFixed(6));

  return {
    widgets: resolved,
    outOfBoundsWidgets,
    widgetCollisions,
    hudCoverageRatio,
  };
}

/**
 * Resolves normalized dynamicMasks into physical raster pixel rectangles.
 */
export function resolvePixelDynamicMasks(scenario, rasterWidth, rasterHeight, logicalWidth, logicalHeight) {
  const raw = Array.isArray(scenario.dynamicMasks) ? scenario.dynamicMasks : [];
  return raw.map((m) => {
    const [nx0, ny0, nx1, ny1] = m.rectNorm;
    const x = Math.round(nx0 * rasterWidth);
    const y = Math.round(ny0 * rasterHeight);
    const width = Math.max(1, Math.round((nx1 - nx0) * rasterWidth));
    const height = Math.max(1, Math.round((ny1 - ny0) * rasterHeight));
    return {
      id: m.id,
      kind: m.kind,
      rectNorm: [...m.rectNorm],
      x,
      y,
      width,
      height,
      logicalRect: {
        x: Math.round(nx0 * logicalWidth),
        y: Math.round(ny0 * logicalHeight),
        width: Math.max(1, Math.round((nx1 - nx0) * logicalWidth)),
        height: Math.max(1, Math.round((ny1 - ny0) * logicalHeight)),
      },
    };
  });
}

function computeUnmaskedPixelSha256(rgba, rasterWidth, rasterHeight, pixelMasks) {
  if (!pixelMasks || pixelMasks.length === 0) {
    return crypto.createHash('sha256').update(rgba).digest('hex');
  }
  const scrubbed = new Uint8Array(rgba);
  const u32 = new Uint32Array(scrubbed.buffer, scrubbed.byteOffset, rasterWidth * rasterHeight);
  for (const m of pixelMasks) {
    fillRect32(u32, rasterWidth, rasterHeight, m.x, m.y, m.width, m.height, 0);
  }
  return crypto.createHash('sha256').update(scrubbed).digest('hex');
}

function paintMinimapDomainSwatch(u32, rasterW, rasterH, rect, domainModel, dpr) {
  const bgRgb = hexToRgbTuple(domainModel?.projection?.backgroundHex, [24, 24, 30]);
  const pad = Math.max(3, Math.round(6 * dpr));
  const innerX = rect.x + pad;
  const innerY = rect.y + pad;
  const innerW = Math.max(8, rect.width - pad * 2);
  const innerH = Math.max(8, rect.height - Math.round(26 * dpr));

  fillRect32(
    u32,
    rasterW,
    rasterH,
    innerX,
    innerY,
    innerW,
    innerH,
    packRgba32LittleEndian(bgRgb[0], bgRgb[1], bgRgb[2], 255)
  );

  const domainKey = domainModel?.domainKey || 'overworld';
  if (domainKey === 'subterranean') {
    // Obsidian fog base with only explored rooms rendered
    const rooms = domainModel?.topology?.visibleRooms || [];
    const roomFill = packRgba32LittleEndian(38, 48, 68, 255);
    const roomBorder = packRgba32LittleEndian(124, 147, 184, 255);
    rooms.forEach((rm, idx) => {
      const rw = Math.max(10, Math.round(innerW * 0.24));
      const rh = Math.max(10, Math.round(innerH * 0.22));
      const rx = innerX + Math.round(innerW * 0.36) + (idx % 2) * Math.round(rw * 0.8);
      const ry = innerY + Math.round(innerH * 0.36) + Math.floor(idx / 2) * Math.round(rh * 0.8);
      fillRect32(u32, rasterW, rasterH, rx, ry, rw, rh, roomFill);
      strokeRect32(u32, rasterW, rasterH, rx, ry, rw, rh, Math.max(1, dpr), roomBorder);
    });
  } else if (domainKey === 'maritime') {
    const contour = packRgba32LittleEndian(38, 96, 146, 255);
    const beacon = packRgba32LittleEndian(250, 204, 21, 255);
    strokeRect32(u32, rasterW, rasterH, innerX + 10 * dpr, innerY + 10 * dpr, innerW - 20 * dpr, innerH - 20 * dpr, Math.max(1, dpr), contour);
    fillRect32(u32, rasterW, rasterH, innerX + Math.round(innerW * 0.72), innerY + Math.round(innerH * 0.24), Math.round(6 * dpr), Math.round(6 * dpr), beacon);
  } else if (domainKey === 'floating_island') {
    const platformFill = packRgba32LittleEndian(52, 74, 114, 255);
    const platformRim = packRgba32LittleEndian(147, 197, 253, 255);
    const pw = Math.round(innerW * 0.46);
    const ph = Math.round(innerH * 0.38);
    const px = innerX + Math.round((innerW - pw) / 2);
    const py = innerY + Math.round((innerH - ph) / 2);
    fillRect32(u32, rasterW, rasterH, px, py, pw, ph, platformFill);
    strokeRect32(u32, rasterW, rasterH, px, py, pw, ph, Math.max(1, dpr), platformRim);
  } else if (domainKey === 'interior') {
    const roomFill = packRgba32LittleEndian(68, 54, 38, 255);
    const wallStroke = packRgba32LittleEndian(200, 164, 110, 255);
    const rx = innerX + Math.round(innerW * 0.14);
    const ry = innerY + Math.round(innerH * 0.16);
    const rw = Math.round(innerW * 0.72);
    const rh = Math.round(innerH * 0.68);
    fillRect32(u32, rasterW, rasterH, rx, ry, rw, rh, roomFill);
    strokeRect32(u32, rasterW, rasterH, rx, ry, rw, rh, Math.max(2, 2 * dpr), wallStroke);
  } else {
    // Overworld river band + road + settlement pin
    const riverColor = packRgba32LittleEndian(82, 142, 178, 255);
    const roadColor = packRgba32LittleEndian(140, 107, 63, 255);
    const pinColor = packRgba32LittleEndian(140, 29, 27, 255);
    fillRect32(u32, rasterW, rasterH, innerX, innerY + Math.round(innerH * 0.45), innerW, Math.max(4, Math.round(10 * dpr)), riverColor);
    fillRect32(u32, rasterW, rasterH, innerX + Math.round(innerW * 0.48), innerY, Math.max(3, Math.round(6 * dpr)), innerH, roadColor);
    fillRect32(u32, rasterW, rasterH, innerX + Math.round(innerW * 0.56), innerY + Math.round(innerH * 0.30), Math.round(7 * dpr), Math.round(7 * dpr), pinColor);
  }

  // Player headingpip at center
  const cx = innerX + Math.round(innerW / 2);
  const cy = innerY + Math.round(innerH / 2);
  const pip = Math.max(3, Math.round(4 * dpr));
  fillRect32(u32, rasterW, rasterH, cx - pip, cy - pip, pip * 2, pip * 2, packRgba32LittleEndian(250, 232, 152, 255));
}

function renderDeterministicScenarioFramebuffer(scenario, viewport, widgetLayout, pixelMasks, domainModel, portraitEntry, options = {}) {
  const rasterW = Math.round(viewport.width * viewport.devicePixelRatio);
  const rasterH = Math.round(viewport.height * viewport.devicePixelRatio);
  const dpr = viewport.devicePixelRatio;
  const rgba = new Uint8Array(rasterW * rasterH * 4);
  const u32 = new Uint32Array(rgba.buffer, rgba.byteOffset, rasterW * rasterH);

  const [skyR, skyG, skyB] = scenario.palette.sky;
  const [gndR, gndG, gndB] = scenario.palette.ground;
  const [pnlR, pnlG, pnlB] = scenario.palette.panel;
  const [accR, accG, accB] = scenario.palette.accent;

  const horizonY = Math.round(rasterH * 0.54);

  // 1. Deterministic sky & ground horizon bands
  for (let y = 0; y < rasterH; y += 1) {
    let r;
    let g;
    let b;
    if (y < horizonY) {
      const t = y / Math.max(1, horizonY);
      r = Math.round(skyR * (0.85 + 0.25 * t));
      g = Math.round(skyG * (0.85 + 0.25 * t));
      b = Math.round(skyB * (0.85 + 0.22 * t));
    } else {
      const t = (y - horizonY) / Math.max(1, rasterH - horizonY);
      r = Math.round(gndR * (1.05 - 0.3 * t));
      g = Math.round(gndG * (1.05 - 0.3 * t));
      b = Math.round(gndB * (1.05 - 0.3 * t));
    }
    const packed = packRgba32LittleEndian(
      Math.min(255, Math.max(0, r)),
      Math.min(255, Math.max(0, g)),
      Math.min(255, Math.max(0, b)),
      255
    );
    u32.fill(packed, y * rasterW, (y + 1) * rasterW);
  }

  // 2. Deterministic architectural / terrain silhouette blocks from scenario.fixedSeed
  const staticRng = mulberry32(fnv1a32(`${scenario.fixedSeed}:${viewport.id}`));
  for (let i = 0; i < 6; i += 1) {
    const bw = Math.round((0.08 + staticRng() * 0.12) * rasterW);
    const bh = Math.round((0.10 + staticRng() * 0.18) * rasterH);
    const bx = Math.round((0.08 + i * 0.14) * rasterW);
    const by = horizonY - Math.round(bh * 0.65);
    const shade = 0.72 + (i % 3) * 0.08;
    const silColor = packRgba32LittleEndian(
      Math.min(255, Math.round(gndR * shade)),
      Math.min(255, Math.round(gndG * shade)),
      Math.min(255, Math.round(gndB * shade)),
      255
    );
    fillRect32(u32, rasterW, rasterH, bx, by, bw, bh, silColor);
  }

  // 3. Dynamic water / weather / particle zones STRICTLY inside pixelMasks
  const dynamicSeedStr = String(options.dynamicPhaseSeed ?? scenario.fixedSeed);
  for (const mask of pixelMasks) {
    const dynRng = mulberry32(fnv1a32(`${dynamicSeedStr}:${mask.id}:${mask.kind}`));
    const speckCount = 36;
    for (let s = 0; s < speckCount; s += 1) {
      const sw = Math.max(2, Math.min(mask.width, Math.round((4 + dynRng() * 14) * dpr)));
      const sh = Math.max(2, Math.min(mask.height, Math.round((2 + dynRng() * 8) * dpr)));
      const sx = mask.x + Math.floor(dynRng() * Math.max(1, mask.width - sw));
      const sy = mask.y + Math.floor(dynRng() * Math.max(1, mask.height - sh));
      const color =
        mask.kind === 'water'
          ? packRgba32LittleEndian(110 + Math.floor(dynRng() * 90), 175 + Math.floor(dynRng() * 65), 235, 255)
          : mask.kind === 'weather'
            ? packRgba32LittleEndian(195 + Math.floor(dynRng() * 50), 210 + Math.floor(dynRng() * 40), 235, 255)
            : packRgba32LittleEndian(225, 150 + Math.floor(dynRng() * 85), 68 + Math.floor(dynRng() * 60), 255);
      fillRect32(u32, rasterW, rasterH, sx, sy, sw, sh, color);
    }
  }

  // 4. Deterministic HUD & Modal Widgets (outside dynamicMasks)
  const panelColor = packRgba32LittleEndian(pnlR, pnlG, pnlB, 255);
  const borderColor = packRgba32LittleEndian(accR, accG, accB, 255);
  const headerBarColor = packRgba32LittleEndian(
    Math.min(255, Math.round(pnlR * 0.75 + accR * 0.25)),
    Math.min(255, Math.round(pnlG * 0.75 + accG * 0.25)),
    Math.min(255, Math.round(pnlB * 0.75 + accB * 0.25)),
    255
  );

  for (const w of widgetLayout.widgets) {
    const r = w.rasterRect;
    fillRect32(u32, rasterW, rasterH, r.x, r.y, r.width, r.height, panelColor);
    const headerH = Math.min(Math.round(r.height * 0.28), Math.round(24 * dpr));
    fillRect32(u32, rasterW, rasterH, r.x, r.y, r.width, headerH, headerBarColor);
    strokeRect32(u32, rasterW, rasterH, r.x, r.y, r.width, r.height, Math.max(2, Math.round(2 * dpr)), borderColor);

    if (w.id === 'hud_live_minimap' && domainModel) {
      paintMinimapDomainSwatch(u32, rasterW, rasterH, r, domainModel, dpr);
    } else if (w.id === 'grand_atlas_codex_modal' && domainModel) {
      paintMinimapDomainSwatch(u32, rasterW, rasterH, r, domainModel, dpr);
    } else if (portraitEntry && (w.id.includes('portrait') || w.id.includes('inspector') || w.id.includes('wardrobe_garment') || w.id.includes('lobby'))) {
      const pHash = fnv1a32(portraitEntry.cacheKey);
      const swatchColor = packRgba32LittleEndian(
        64 + ((pHash >> 16) & 0x7f),
        64 + ((pHash >> 8) & 0x7f),
        64 + (pHash & 0x7f),
        255
      );
      const box = Math.min(Math.round(36 * dpr), Math.max(8, r.height - Math.round(16 * dpr)));
      fillRect32(u32, rasterW, rasterH, r.x + Math.round(10 * dpr), r.y + Math.round(8 * dpr), box, box, swatchColor);
      strokeRect32(u32, rasterW, rasterH, r.x + Math.round(10 * dpr), r.y + Math.round(8 * dpr), box, box, Math.max(1, dpr), borderColor);
    }
  }

  return rgba;
}

// Precomputed IEEE 802.3 CRC32 table for standard PNG chunk encoding
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(typeAscii, dataBuf) {
  const typeBuf = Buffer.from(typeAscii, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(dataBuf.length, 0);
  const crcInput = Buffer.concat([typeBuf, dataBuf]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, crcInput, crcBuf]);
}

/**
 * Encodes a raw RGBA Uint8Array into a valid 8-bit RGBA PNG Buffer using node:zlib.
 */
export function encodeRgbaToPngBuffer(rgba, width, height) {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  if (!(rgba instanceof Uint8Array) || rgba.length !== w * h * 4) {
    throw new Error(`Invalid RGBA buffer length ${rgba?.length} for ${w}x${h}`);
  }
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = w * 4;
  const rawScanlines = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y += 1) {
    const dstOff = y * (stride + 1);
    rawScanlines[dstOff] = 0; // Filter type 0 (None)
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride).copy(rawScanlines, dstOff + 1);
  }
  const compressed = zlib.deflateSync(rawScanlines, { level: 6 });

  return Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

export class VisualScenario {
  static listScenarios() {
    return VISUAL_SCENARIOS_17;
  }

  static listCanonicalViewports() {
    return CANONICAL_VIEWPORT_MATRIX;
  }

  /**
   * Captures a deterministic visual frame + domain/portrait/layout audit for a scenario and viewport.
   */
  static capture(scenarioId, viewportConfig = '1280x800', options = {}) {
    const scenario = VISUAL_SCENARIO_BY_ID[String(scenarioId || '').trim()];
    if (!scenario) {
      const err = new Error(`Unknown visual scenario "${scenarioId}"`);
      err.code = 'UNKNOWN_VISUAL_SCENARIO';
      throw err;
    }

    const viewport = parseViewportConfig(viewportConfig);
    const rasterWidth = Math.round(viewport.width * viewport.devicePixelRatio);
    const rasterHeight = Math.round(viewport.height * viewport.devicePixelRatio);

    const domainContext = options.overrideDomainContext || scenario.domainContext || null;
    const domainModel = domainContext
      ? new MapDomainResolver().resolve(domainContext)
      : null;

    const portraitProvider = options.portraitProvider || PortraitProvider.getDefaultProvider();
    const portraitEntry = scenario.actorSample
      ? portraitProvider.get(scenario.actorSample, 'md')
      : null;

    const widgetLayout = resolveScenarioWidgetLayout(scenario, viewport, options);
    const pixelMasks = resolvePixelDynamicMasks(
      scenario,
      rasterWidth,
      rasterHeight,
      viewport.width,
      viewport.height
    );

    // Ensure no dynamic mask overlaps any HUD widget
    const maskedWidgetOverlaps = [];
    for (const w of widgetLayout.widgets) {
      for (const m of pixelMasks) {
        if (rectsOverlap(w.rasterRect, m)) {
          maskedWidgetOverlaps.push(`${w.id}<->${m.id}`);
        }
      }
    }

    const rgba = renderDeterministicScenarioFramebuffer(
      scenario,
      viewport,
      widgetLayout,
      pixelMasks,
      domainModel,
      portraitEntry,
      options
    );

    const fullPixelSha256 = crypto.createHash('sha256').update(rgba).digest('hex');
    const unmaskedPixelSha256 = computeUnmaskedPixelSha256(rgba, rasterWidth, rasterHeight, pixelMasks);

    const domainAudit = domainModel
      ? {
          domainKey: domainModel.domainKey,
          spatialDomainId: domainModel.spatialDomainId,
          floorIndex: domainModel.floorIndex,
          projectionMode: domainModel.projection?.mode || null,
          scaleRatioLabel: domainModel.projection?.scaleRatioLabel || null,
          surfaceLandmarkCount: Array.isArray(domainModel.surfaceLandmarks)
            ? domainModel.surfaceLandmarks.length
            : 0,
          domainLandmarkCount: Array.isArray(domainModel.landmarks)
            ? domainModel.landmarks.length
            : 0,
          fogEnabled: Boolean(domainModel.fogState?.enabled),
          fogVisibleRooms: domainModel.fogState?.visibleRoomCount ?? null,
          fogHiddenRooms: domainModel.fogState?.hiddenRoomCount ?? null,
        }
      : {
          domainKey: null,
          spatialDomainId: null,
          floorIndex: null,
          projectionMode: null,
          scaleRatioLabel: null,
          surfaceLandmarkCount: 0,
          domainLandmarkCount: 0,
          fogEnabled: false,
          fogVisibleRooms: null,
          fogHiddenRooms: null,
        };

    const layoutPayload = JSON.stringify({
      scenarioId: scenario.id,
      viewportId: viewport.id,
      hudMode: scenario.hudMode,
      domainKey: domainAudit.domainKey,
      surfaceLandmarkCount: domainAudit.surfaceLandmarkCount,
      portraitKey: portraitEntry?.cacheKey || null,
      widgets: widgetLayout.widgets.map((w) => ({
        id: w.id,
        x: w.x,
        y: w.y,
        width: w.width,
        height: w.height,
      })),
    });
    const layoutDigestSha256 = crypto.createHash('sha256').update(layoutPayload).digest('hex');

    const includeRgba = options.includeRgba !== false;

    return {
      scenarioId: scenario.id,
      index: scenario.index,
      titleZh: scenario.titleZh,
      hudMode: scenario.hudMode,
      fixedSeed: scenario.fixedSeed,
      fixedTimeSec: scenario.fixedTimeSec,
      viewport,
      width: viewport.width,
      height: viewport.height,
      rasterWidth,
      rasterHeight,
      maxHudCoverageRatio: scenario.maxHudCoverageRatio,
      hudCoverageRatio: widgetLayout.hudCoverageRatio,
      widgets: widgetLayout.widgets,
      outOfBoundsWidgets: widgetLayout.outOfBoundsWidgets,
      widgetCollisions: widgetLayout.widgetCollisions,
      maskedWidgetOverlaps,
      pixelMasks,
      domainAudit,
      portraitAudit: portraitEntry
        ? {
            cacheKey: portraitEntry.cacheKey,
            sizePx: portraitEntry.sizePx,
            hasDataUrl: portraitEntry.dataUrl.startsWith('data:image/svg+xml;utf8,'),
          }
        : null,
      connectionState: scenario.connectionState || null,
      unmaskedPixelSha256,
      fullPixelSha256,
      layoutDigestSha256,
      rgba: includeRgba ? rgba : null,
      toPngBuffer() {
        return encodeRgbaToPngBuffer(rgba, rasterWidth, rasterHeight);
      },
    };
  }

  /**
   * Optional browser-driver capture hook when a Playwright/Puppeteer page is provided.
   */
  static async captureWithBrowser(browserPage, scenarioId, viewportConfig = '1280x800', options = {}) {
    const deterministicFrame = VisualScenario.capture(scenarioId, viewportConfig, options);
    if (!browserPage || typeof browserPage.setViewportSize !== 'function') {
      return {
        ...deterministicFrame,
        driver: 'headless-software-raster',
        browserScreenshotBytes: 0,
      };
    }
    const vp = deterministicFrame.viewport;
    await browserPage.setViewportSize({ width: vp.width, height: vp.height });
    if (options.url && typeof browserPage.goto === 'function') {
      const sep = options.url.includes('?') ? '&' : '?';
      await browserPage.goto(
        `${options.url}${sep}visualScenario=${encodeURIComponent(scenarioId)}&seed=${encodeURIComponent(deterministicFrame.fixedSeed)}&uiScale=${vp.uiScale}`
      );
    }
    const pngBuf = typeof browserPage.screenshot === 'function'
      ? await browserPage.screenshot({ type: 'png' })
      : deterministicFrame.toPngBuffer();
    return {
      ...deterministicFrame,
      driver: 'browser-playwright',
      browserScreenshotBytes: pngBuf.length,
      browserPngBuffer: pngBuf,
    };
  }
}
