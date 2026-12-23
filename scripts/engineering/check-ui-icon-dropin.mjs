#!/usr/bin/env node
/** Strict derivative admission. --probe exercises atlas transport only. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, isDeepStrictEqual } from 'node:util';
import { computeSha256Hex as digest, decodePngBufferToRgba } from '../art/atlas/software-ortho-baker.mjs';
import { evaluateCategoryPass } from './lib/category-pass.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const MANIFEST = 'godot/assets/ui/atlas/icon-manifest.json';
const CATALOG = 'godot/data/full_catalog_registry.json';
const HELPER = 'godot/scripts/atlas_icon_helper.gd';
const CHECKER = 'godot/tests/headless_icon_dropin.gd';

function requireIcon(ok, message) {
  if (!ok) throw new Error(message);
}

function visibleBytes(rgba) {
  for (let i = 0; i < rgba.length; i += 4) {
    if (!rgba[i + 3]) rgba.fill(0, i, i + 3);
  }
  return rgba;
}

// Box reconstruction uses alpha-weighted RGB. A 256 px master must deliver
// the exact 128 px atlas icon. Continue the same filter for both QA sizes.
export function halfIcon(pixels, size) {
  const output = new Uint8Array(size * size);
  let dest = 0;
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const p = (y * size + x) * 4;
      const offsets = [p, p + 4, p + size * 4, p + size * 4 + 4];
      const alpha = offsets.reduce((sum, i) => sum + pixels[i + 3], 0);
      output[dest + 3] = Math.round(alpha / 4);
      if (output[dest + 3]) {
        for (let c = 0; c < 3; c++) {
          const weighted = offsets.reduce((sum, i) => sum + pixels[i + 3] * pixels[i + c], 0);
          output[dest + c] = Math.round(weighted / alpha);
        }
      }
      dest += 4;
    }
  }
  return output;
}

function readTile(read, manifest, key) {
  requireIcon(manifest.contractVersion === 1 && Object.hasOwn(manifest.assets, key), 'Missing canonical key. Fallback forbidden');
  const sprite = manifest.assets[key];
  const page = manifest.pages[sprite.page];
  requireIcon(sprite.assetId === key && page?.pageId === sprite.page && page.format === 'png', 'Asset or page ID mismatch');
  const file = path.posix.basename(page.url);
  requireIcon(/^[a-z0-9_-]+\.png$/.test(file) && page.url === '/art/atlas/' + file &&
    page.relativePath === 'public' + page.url, 'Noncanonical page URL');
  const bytes = read('godot/assets/ui/atlas/' + file);
  requireIcon(digest(bytes) === page.sha256 && digest(read(page.relativePath)) === page.sha256, 'Atlas page SHA-256 mismatch');
  const { width, height, rgba } = decodePngBufferToRgba(bytes);
  requireIcon(width === page.width && height === page.height &&
    width === manifest.renderSpec.pageWidth && height === manifest.renderSpec.pageHeight, 'Page dimensions differ');
  const [x, y, w, h] = sprite.rect;
  requireIcon(sprite.rect.length === 4 && sprite.rect.every(Number.isSafeInteger) &&
    x >= 0 && y >= 0 && x + w <= width && y + h <= height && w === 128 && h === 128 &&
    manifest.renderSpec.outputSizePx === w, 'Invalid icon region');
  for (const [id, sibling] of Object.entries(manifest.assets)) {
    if (sibling.page !== sprite.page || id === key) continue;
    const [sx, sy, sw, sh] = sibling.rect;
    requireIcon(x + w <= sx || sx + sw <= x || y + h <= sy || sy + sh <= y, 'Atlas region overlaps ' + id);
  }
  const tile = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) {
    const off = ((y + j) * width + x) * 4;
    tile.set(rgba.subarray(off, off + w * 4), j * w * 4);
  }
  let occupied = 0;
  for (let i = 3; i < tile.length; i += 4) if (tile[i]) occupied++;
  requireIcon(occupied > 0 && occupied < w * h && occupied === sprite.nonTransparentPixels, 'Wrong atlas pixel coverage');
  return {
    page: sprite.page, pagePath: 'res://assets/ui/atlas/' + file, pageSha256: page.sha256,
    rect: sprite.rect, tileSha256: digest(visibleBytes(tile)),
  };
}

function verifyReviewedPixels(row, dir, tile) {
  const pass = evaluateCategoryPass(row, { evidenceRoot: dir });
  requireIcon(pass.ok, pass.errors.join(', '));
  const pixels = size => {
    const proof = row.review.views[size];
    const bytes = fs.readFileSync(path.resolve(dir, proof.path));
    requireIcon(digest(bytes) === proof.sha256, 'Review image changed during inspection');
    return visibleBytes(decodePngBufferToRgba(bytes).rgba);
  };
  const target = halfIcon(pixels(256), 256);
  requireIcon(digest(target) === tile.tileSha256, 'Reviewed 256px master does not produce the shipped 128px tile');
  const small = halfIcon(target, 128);
  requireIcon(digest(small) === digest(pixels(64)) && digest(halfIcon(small, 64)) === digest(pixels(32)),
    'Reviewed 64px/32px samples do not match the shipped icon');
}

export function verifyIconDropIn({ entry, probe, godotReceipt, root = ROOT }) {
  try {
    requireIcon(Boolean(entry) !== Boolean(probe), 'Choose exactly one of --entry <reviewed.json> or --probe <canonicalKey>');
    const read = file => fs.readFileSync(path.join(root, file));
    const entryFile = entry && fs.realpathSync(entry);
    const input = entryFile && fs.readFileSync(entryFile);
    const row = input && JSON.parse(input);
    if (entry) requireIcon(row?.category === 'ui_icon', 'Expected one ui_icon receipt');
    const key = probe || row.resourceKey;
    const manifestBytes = read(MANIFEST);
    const manifest = JSON.parse(manifestBytes);
    requireIcon(digest(manifestBytes) === digest(read('public/art/atlas/icon-manifest.json')), 'Public and Godot manifests differ');
    const catalogBytes = read(CATALOG);
    const sources = JSON.parse(catalogBytes).entries;
    const binding = id => Object.hasOwn(manifest.assets, id) ? id : Object.hasOwn(manifest.aliases, id) ? manifest.aliases[id] : null;
    if (entry) {
      requireIcon(row.sourceEntryId === row.id && sources.filter(e => e.id === row.id).length === 1, 'Invalid source entry');
      requireIcon(binding(row.id) === key, 'No explicit atlas binding from this source entry to the requested key');
      requireIcon(row.projection === manifest.renderSpec.projection && row.yawDeg === manifest.renderSpec.azimuthDeg &&
        row.pitchDeg === manifest.renderSpec.elevationDeg, 'Projection differs from atlas bake');
    }
    const tile = readTile(read, manifest, key);
    if (entry) verifyReviewedPixels(row, path.dirname(entryFile), tile);
    const expected = {
      ok: true, version: 1, probe: Boolean(probe), sourceEntryId: row?.id ?? '', entrySha256: input ? digest(input) : '',
      resourceKey: key, resolvedId: key, ...tile, manifestSha256: digest(manifestBytes),
      registrySha256: digest(catalogBytes), helperSha256: digest(read(HELPER)), checkerSha256: digest(read(CHECKER)),
    };
    requireIcon(godotReceipt, 'A fresh --godot-receipt is required');
    const actual = JSON.parse(fs.readFileSync(godotReceipt, 'utf8'));
    for (const [field, value] of Object.entries(expected)) {
      requireIcon(isDeepStrictEqual(actual[field], value), 'Godot receipt mismatch: ' + field);
    }
    const boundSources = sources.filter(e => Object.hasOwn(manifest.assets, binding(e.id))).length;
    return { ok: true, admitted: Boolean(entry), mode: probe ? 'atlas-probe' : 'icon-dropin',
      key, sourceEntryId: expected.sourceEntryId, boundSources, ...tile };
  } catch (err) {
    return { ok: false, admitted: false, errors: [err.message] };
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: {
    entry: { type: 'string' }, probe: { type: 'string' }, 'godot-receipt': { type: 'string' }, help: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('Use --entry <reviewed.json> or --probe <canonicalKey> with --godot-receipt <headless-result.json>');
  } else {
    const result = verifyIconDropIn({ ...values, godotReceipt: values['godot-receipt'] });
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exitCode = 1;
  }
}
