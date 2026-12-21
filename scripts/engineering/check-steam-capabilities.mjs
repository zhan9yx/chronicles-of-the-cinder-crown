#!/usr/bin/env node
/**
 * Ticket R01B: Steam Capability & Leak Hygiene Gate.
 * Audits godot/scripts/steam_bootstrap.gd, godot/scripts/platform_overlay.gd,
 * and godot/export_presets.cfg:
 *   - Verifies AUTHORIZED_GODOTSTEAM_VERSIONS table presence,
 *   - Rejects bundled Spacewar test App ID (480) / steam_appid.txt, private keys,
 *     or developer host paths,
 *   - Verifies invites/multiplayer are strictly unavailable (multiplayer_tbd_unavailable)
 *     and offline_degradation is enabled,
 *   - Generates rust/seed_core/fixtures/native/r01b.json.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DEFAULT_FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/r01b.json');

const TEST_APP_ID_RE = /\b(?:steam_appid|app_id|appid)\s*[:=]\s*["']?480["']?\b/i;
const PRIVATE_KEY_RE = /-----BEGIN\s+(?:RSA\s+|EC\s+|OPENSSH\s+)?PRIVATE\s+KEY-----/;
const DEV_HOST_PATH_RE = /(?:\/Users\/[A-Za-z0-9._\-]+|\/home\/[A-Za-z0-9._\-]+|[A-Za-z]:\\Users\\[A-Za-z0-9._\-]+)/;

function sha256Hex(str) {
  return crypto.createHash('sha256').update(Buffer.from(String(str), 'utf8')).digest('hex');
}

/**
 * Pure text auditor usable both on live repo files and on fault-injected strings in tests.
 */
export function auditSteamBundleTexts({
  steamBootstrapText,
  platformOverlayText,
  exportPresetsText,
  bundledAppIdFileExists = false,
}) {
  const errors = [];

  if (bundledAppIdFileExists) {
    errors.push('Forbidden steam_appid.txt found in repo or godot staging directory');
  }

  const files = [
    ['steam_bootstrap.gd', String(steamBootstrapText || '')],
    ['platform_overlay.gd', String(platformOverlayText || '')],
    ['export_presets.cfg', String(exportPresetsText || '')],
  ];

  for (const [name, content] of files) {
    if (TEST_APP_ID_RE.test(content)) {
      errors.push(`Forbidden test App ID (480) detected in ${name}`);
    }
    if (PRIVATE_KEY_RE.test(content)) {
      errors.push(`Forbidden private key material detected in ${name}`);
    }
    if (DEV_HOST_PATH_RE.test(content)) {
      errors.push(`Forbidden developer host path detected in ${name}`);
    }
  }

  const sb = String(steamBootstrapText || '');
  if (!sb.includes('AUTHORIZED_GODOTSTEAM_VERSIONS')) {
    errors.push('steam_bootstrap.gd missing AUTHORIZED_GODOTSTEAM_VERSIONS table');
  }
  if (!sb.includes('func probe_platform()')) {
    errors.push('steam_bootstrap.gd missing probe_platform()');
  }
  if (!sb.includes('steam_library_absent')) {
    errors.push('steam_bootstrap.gd missing honest steam_library_absent blocking reason');
  }
  if (!sb.includes('multiplayer_tbd_unavailable')) {
    errors.push('steam_bootstrap.gd missing multiplayer_tbd_unavailable status for invites/multiplayer');
  }
  if (!sb.includes('offline_degradation')) {
    errors.push('steam_bootstrap.gd missing offline_degradation capability flag');
  }
  if (!sb.includes('memory_only_ephemeral')) {
    errors.push('steam_bootstrap.gd missing memory_only_ephemeral ticket policy');
  }

  const po = String(platformOverlayText || '');
  if (!po.includes('func on_overlay_toggled(') || !po.includes('noop')) {
    errors.push('platform_overlay.gd missing clean local no-op degradation in on_overlay_toggled');
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

export function checkSteamCapabilities(options = {}) {
  const outPath = options.outPath ? path.resolve(options.outPath) : DEFAULT_FIXTURE_PATH;
  const sbPath = path.join(REPO_ROOT, 'godot/scripts/steam_bootstrap.gd');
  const poPath = path.join(REPO_ROOT, 'godot/scripts/platform_overlay.gd');
  const presetsPath = path.join(REPO_ROOT, 'godot/export_presets.cfg');

  const steamBootstrapText = fs.readFileSync(sbPath, 'utf8');
  const platformOverlayText = fs.readFileSync(poPath, 'utf8');
  const exportPresetsText = fs.readFileSync(presetsPath, 'utf8');
  const bundledAppIdFileExists =
    fs.existsSync(path.join(REPO_ROOT, 'steam_appid.txt')) ||
    fs.existsSync(path.join(REPO_ROOT, 'godot/steam_appid.txt'));

  const audit = auditSteamBundleTexts({
    steamBootstrapText,
    platformOverlayText,
    exportPresetsText,
    bundledAppIdFileExists,
  });

  // Negative fault-injection proofs
  const appIdReject = auditSteamBundleTexts({
    steamBootstrapText: `${steamBootstrapText}\nconst app_id = 480\n`,
    platformOverlayText,
    exportPresetsText,
  });
  const keyReject = auditSteamBundleTexts({
    steamBootstrapText,
    platformOverlayText,
    exportPresetsText: `${exportPresetsText}\n# -----BEGIN PRIVATE KEY-----\n`,
  });
  const pathReject = auditSteamBundleTexts({
    steamBootstrapText: `${steamBootstrapText}\n# /Users/dev/secret\n`,
    platformOverlayText,
    exportPresetsText,
  });

  const fixtureWithoutHash = {
    ticket: 'R01B',
    module: 'steam_capabilities_r01b',
    baseline_sha: '1564dc39426ed35417f3d57844c17180fd47a985',
    generatedAt: '2026-12-18',
    auditOk: audit.ok,
    errors: audit.errors,
    sandboxExpectedCaps: {
      available: false,
      sdk_loaded: false,
      offline_degradation: true,
      launch: { available: false, blocked: true, reason: 'steam_library_absent' },
      overlay: { available: false, blocked: true, reason: 'steam_library_absent' },
      invites: { available: false, blocked: true, status: 'multiplayer_tbd_unavailable' },
      multiplayer: { available: false, blocked: true, status: 'multiplayer_tbd_unavailable' },
      achievements: { available: false, blocked: true, reason: 'steam_library_absent' },
      cloud_saves: { available: false, blocked: true, reason: 'steam_library_absent' },
      ticket_storage_policy: 'memory_only_ephemeral',
    },
    negativeGuards: {
      testAppId480Rejected: !appIdReject.ok,
      privateKeyRejected: !keyReject.ok,
      devHostPathRejected: !pathReject.ok,
    },
  };

  const fixture = {
    ...fixtureWithoutHash,
    sha256: sha256Hex(JSON.stringify(fixtureWithoutHash)),
  };

  if (options.write !== false) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  }

  const ok =
    audit.ok &&
    fixture.negativeGuards.testAppId480Rejected &&
    fixture.negativeGuards.privateKeyRejected &&
    fixture.negativeGuards.devHostPathRejected;

  return { ok, outPath, fixture };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const res = checkSteamCapabilities();
  console.log(
    JSON.stringify({
      ok: res.ok,
      outPath: res.outPath,
      auditOk: res.fixture.auditOk,
      negativeGuards: res.fixture.negativeGuards,
      sha256: res.fixture.sha256,
    })
  );
  if (!res.ok) process.exit(1);
}
