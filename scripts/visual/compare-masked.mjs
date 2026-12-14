/**
 * @file scripts/visual/compare-masked.mjs
 * WP-04-07 Read-Only Dynamic-Region-Masked Pixel & Layout Visual Regression Comparator.
 *
 * Red-line compliance:
 *   - NEVER mutates or overwrites baseline snapshots or manifests to hide regressions.
 *   - Dynamic water, particle, and weather mask zones suppress false-positive animation noise
 *     while recording maskedDynamicDiffPixels for diagnostic reporting.
 *   - Any unmasked UI pixel shift, missing panel, out-of-bounds overflow, or wrong map domain
 *     is immediately flagged with a structured Before/After diff report.
 */

function rectContains(mask, x, y) {
  return (
    x >= mask.x &&
    x < mask.x + mask.width &&
    y >= mask.y &&
    y < mask.y + mask.height
  );
}

export function buildDynamicMaskBitmap(width, height, pixelMasks = []) {
  const bitmap = new Uint8Array(width * height);
  if (!Array.isArray(pixelMasks) || pixelMasks.length === 0) {
    return bitmap;
  }
  for (const m of pixelMasks) {
    if (!m) continue;
    const x0 = Math.max(0, Math.min(width, Math.floor(Number(m.x) || 0)));
    const y0 = Math.max(0, Math.min(height, Math.floor(Number(m.y) || 0)));
    const x1 = Math.max(x0, Math.min(width, Math.ceil((Number(m.x) || 0) + (Number(m.width) || 0))));
    const y1 = Math.max(y0, Math.min(height, Math.ceil((Number(m.y) || 0) + (Number(m.height) || 0))));
    for (let y = y0; y < y1; y += 1) {
      const row = y * width;
      for (let x = x0; x < x1; x += 1) {
        bitmap[row + x] = 1;
      }
    }
  }
  return bitmap;
}

export function compareWidgetLayouts(baseWidgets = [], candWidgets = [], tolerancePx = 0) {
  const diffs = [];
  const baseById = new Map(baseWidgets.map((w) => [w.id, w]));
  const candById = new Map(candWidgets.map((w) => [w.id, w]));

  for (const [id, bw] of baseById.entries()) {
    const cw = candById.get(id);
    if (!cw) {
      diffs.push({ widgetId: id, code: 'WIDGET_MISSING', before: bw, after: null });
      continue;
    }
    const dx = Math.abs((cw.x || 0) - (bw.x || 0));
    const dy = Math.abs((cw.y || 0) - (bw.y || 0));
    const dw = Math.abs((cw.width || 0) - (bw.width || 0));
    const dh = Math.abs((cw.height || 0) - (bw.height || 0));
    if (dx > tolerancePx || dy > tolerancePx || dw > tolerancePx || dh > tolerancePx) {
      diffs.push({
        widgetId: id,
        code: 'WIDGET_GEOMETRY_SHIFT',
        delta: { dx, dy, dw, dh },
        before: { x: bw.x, y: bw.y, width: bw.width, height: bw.height },
        after: { x: cw.x, y: cw.y, width: cw.width, height: cw.height },
      });
    }
  }

  for (const [id, cw] of candById.entries()) {
    if (!baseById.has(id)) {
      diffs.push({ widgetId: id, code: 'UNEXPECTED_WIDGET_ADDED', before: null, after: cw });
    }
  }
  return diffs;
}

/**
 * Compares two captured visual frames (RGBA buffers + layout metadata) using dynamic region masks.
 */
export function compareMaskedFrames(baselineFrame, candidateFrame, options = {}) {
  const channelTolerance = Math.max(0, Number(options.channelTolerance ?? 2));
  const maxUnmaskedDiffRatio = Math.max(0, Number(options.maxUnmaskedDiffRatio ?? 0));
  const layoutTolerancePx = Math.max(0, Number(options.layoutTolerancePx ?? 0));

  if (!baselineFrame || !candidateFrame) {
    return {
      ok: false,
      errorCode: 'MISSING_FRAME_INPUT',
      requiresHumanReview: true,
    };
  }

  const bW = Number(baselineFrame.rasterWidth ?? baselineFrame.width);
  const bH = Number(baselineFrame.rasterHeight ?? baselineFrame.height);
  const cW = Number(candidateFrame.rasterWidth ?? candidateFrame.width);
  const cH = Number(candidateFrame.rasterHeight ?? candidateFrame.height);

  if (bW !== cW || bH !== cH) {
    return {
      ok: false,
      errorCode: 'DIMENSION_MISMATCH',
      scenarioId: candidateFrame.scenarioId || baselineFrame.scenarioId || null,
      viewportId: candidateFrame.viewport?.id || baselineFrame.viewport?.id || null,
      beforeDimensions: { width: bW, height: bH },
      afterDimensions: { width: cW, height: cH },
      requiresHumanReview: true,
    };
  }

  const masks = options.dynamicMasks || baselineFrame.pixelMasks || candidateFrame.pixelMasks || [];
  const maskBitmap = buildDynamicMaskBitmap(bW, bH, masks);

  const bRgba = baselineFrame.rgba;
  const cRgba = candidateFrame.rgba;
  if (!(bRgba instanceof Uint8Array) || !(cRgba instanceof Uint8Array) || bRgba.length !== bW * bH * 4 || cRgba.length !== bRgba.length) {
    return {
      ok: false,
      errorCode: 'INVALID_RGBA_BUFFER',
      requiresHumanReview: true,
    };
  }

  let unmaskedTotalPixels = 0;
  let maskedTotalPixels = 0;
  let unmaskedDiffPixels = 0;
  let maskedDynamicDiffPixels = 0;
  let firstUnmaskedDiff = null;
  let minDiffX = Infinity;
  let minDiffY = Infinity;
  let maxDiffX = -1;
  let maxDiffY = -1;

  for (let y = 0; y < bH; y += 1) {
    const rowPix = y * bW;
    for (let x = 0; x < bW; x += 1) {
      const pIdx = rowPix + x;
      const off = pIdx * 4;
      const isMasked = maskBitmap[pIdx] === 1;
      if (isMasked) maskedTotalPixels += 1;
      else unmaskedTotalPixels += 1;

      const dr = Math.abs(bRgba[off] - cRgba[off]);
      const dg = Math.abs(bRgba[off + 1] - cRgba[off + 1]);
      const db = Math.abs(bRgba[off + 2] - cRgba[off + 2]);
      const da = Math.abs(bRgba[off + 3] - cRgba[off + 3]);
      const maxDelta = Math.max(dr, dg, db, da);

      if (maxDelta > channelTolerance) {
        if (isMasked) {
          maskedDynamicDiffPixels += 1;
        } else {
          unmaskedDiffPixels += 1;
          if (!firstUnmaskedDiff) {
            firstUnmaskedDiff = {
              x,
              y,
              beforeRgba: [bRgba[off], bRgba[off + 1], bRgba[off + 2], bRgba[off + 3]],
              afterRgba: [cRgba[off], cRgba[off + 1], cRgba[off + 2], cRgba[off + 3]],
              inDynamicMask: masks.some((m) => rectContains(m, x, y)),
            };
          }
          if (x < minDiffX) minDiffX = x;
          if (y < minDiffY) minDiffY = y;
          if (x > maxDiffX) maxDiffX = x;
          if (y > maxDiffY) maxDiffY = y;
        }
      }
    }
  }

  const unmaskedDiffRatio =
    unmaskedTotalPixels > 0 ? Number((unmaskedDiffPixels / unmaskedTotalPixels).toFixed(6)) : 0;

  const layoutDiffs = compareWidgetLayouts(
    baselineFrame.widgets || [],
    candidateFrame.widgets || [],
    layoutTolerancePx
  );

  const domainMismatch =
    (baselineFrame.domainAudit?.domainKey || null) !== (candidateFrame.domainAudit?.domainKey || null);
  const outOfBoundsCount = Array.isArray(candidateFrame.outOfBoundsWidgets)
    ? candidateFrame.outOfBoundsWidgets.length
    : 0;

  const pixelPass = unmaskedDiffRatio <= maxUnmaskedDiffRatio && unmaskedDiffPixels === 0
    ? true
    : unmaskedDiffRatio <= maxUnmaskedDiffRatio && options.maxUnmaskedDiffRatio !== undefined;
  const ok = pixelPass && layoutDiffs.length === 0 && !domainMismatch && outOfBoundsCount === 0;

  const diffBoundingBox =
    maxDiffX >= 0
      ? {
          x: minDiffX,
          y: minDiffY,
          width: maxDiffX - minDiffX + 1,
          height: maxDiffY - minDiffY + 1,
        }
      : null;

  return {
    ok,
    errorCode: ok
      ? null
      : domainMismatch
        ? 'MAP_DOMAIN_REGRESSION'
        : outOfBoundsCount > 0
          ? 'VIEWPORT_OUT_OF_BOUNDS'
          : unmaskedDiffPixels > 0
            ? 'UNMASKED_PIXEL_REGRESSION'
            : 'WIDGET_LAYOUT_REGRESSION',
    scenarioId: candidateFrame.scenarioId || baselineFrame.scenarioId || null,
    viewportId: candidateFrame.viewport?.id || baselineFrame.viewport?.id || null,
    unmaskedTotalPixels,
    unmaskedDiffPixels,
    unmaskedDiffRatio,
    maskedTotalPixels,
    maskedDynamicDiffPixels,
    firstUnmaskedDiff,
    diffBoundingBox,
    layoutDiffs,
    domainMismatch,
    outOfBoundsCount,
    requiresHumanReview: !ok,
    beforeAfterReport: {
      beforeUnmaskedHash: baselineFrame.unmaskedPixelSha256 || null,
      afterUnmaskedHash: candidateFrame.unmaskedPixelSha256 || null,
      beforeFullHash: baselineFrame.fullPixelSha256 || null,
      afterFullHash: candidateFrame.fullPixelSha256 || null,
      beforeLayoutHash: baselineFrame.layoutDigestSha256 || null,
      afterLayoutHash: candidateFrame.layoutDigestSha256 || null,
      beforeDomain: baselineFrame.domainAudit?.domainKey || null,
      afterDomain: candidateFrame.domainAudit?.domainKey || null,
      unmaskedDiffPixels,
      maskedDynamicDiffPixels,
      diffBoundingBox,
      layoutDiffCount: layoutDiffs.length,
    },
  };
}

/**
 * Compares a captured frame against a frozen manifest baseline entry (read-only).
 */
export function compareCaptureAgainstManifestEntry(manifestEntry, capturedFrame) {
  const errors = [];
  if (!manifestEntry || typeof manifestEntry !== 'object') {
    return {
      ok: false,
      errorCode: 'MISSING_BASELINE_ENTRY',
      errors: ['Baseline entry missing in manifest.json'],
      requiresHumanReview: true,
    };
  }
  if (capturedFrame.unmaskedPixelSha256 !== manifestEntry.unmaskedPixelSha256) {
    errors.push(
      `UNMASKED_PIXEL_HASH_DRIFT: expected ${manifestEntry.unmaskedPixelSha256}, actual ${capturedFrame.unmaskedPixelSha256}`
    );
  }
  if (capturedFrame.layoutDigestSha256 !== manifestEntry.layoutDigestSha256) {
    errors.push(
      `LAYOUT_DIGEST_DRIFT: expected ${manifestEntry.layoutDigestSha256}, actual ${capturedFrame.layoutDigestSha256}`
    );
  }
  if ((capturedFrame.domainAudit?.domainKey || null) !== (manifestEntry.domainKey || null)) {
    errors.push(
      `DOMAIN_DRIFT: expected ${String(manifestEntry.domainKey)}, actual ${String(capturedFrame.domainAudit?.domainKey)}`
    );
  }
  if ((capturedFrame.outOfBoundsWidgets || []).length > 0) {
    errors.push(`OUT_OF_BOUNDS_WIDGETS: ${capturedFrame.outOfBoundsWidgets.join(',')}`);
  }
  if ((capturedFrame.widgetCollisions || []).length > 0) {
    errors.push(`WIDGET_COLLISIONS: ${capturedFrame.widgetCollisions.join(',')}`);
  }
  if (capturedFrame.hudCoverageRatio > manifestEntry.maxHudCoverageRatio + 1e-6) {
    errors.push(
      `HUD_COVERAGE_EXCEEDED: ${capturedFrame.hudCoverageRatio} > ${manifestEntry.maxHudCoverageRatio}`
    );
  }

  return {
    ok: errors.length === 0,
    errorCode: errors.length === 0 ? null : 'BASELINE_REGRESSION_DETECTED',
    scenarioId: capturedFrame.scenarioId,
    viewportId: capturedFrame.viewport.id,
    errors,
    requiresHumanReview: errors.length > 0,
    beforeAfterReport: {
      beforeUnmaskedHash: manifestEntry.unmaskedPixelSha256,
      afterUnmaskedHash: capturedFrame.unmaskedPixelSha256,
      beforeLayoutHash: manifestEntry.layoutDigestSha256,
      afterLayoutHash: capturedFrame.layoutDigestSha256,
      beforeDomain: manifestEntry.domainKey,
      afterDomain: capturedFrame.domainAudit?.domainKey || null,
    },
  };
}
