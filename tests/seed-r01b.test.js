import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_FIXTURE_PATH,
  auditSteamBundleTexts,
  checkSteamCapabilities,
} from '../scripts/engineering/check-steam-capabilities.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('checkSteamCapabilities passes on live repo files with zero errors', () => {
  const res = checkSteamCapabilities({ write: false });
  assert.equal(res.ok, true, `Unexpected audit errors: ${res.fixture.errors.join('; ')}`);
  assert.equal(res.fixture.auditOk, true);
  assert.equal(res.fixture.sandboxExpectedCaps.offline_degradation, true);
  assert.equal(res.fixture.sandboxExpectedCaps.invites.status, 'multiplayer_tbd_unavailable');
  assert.equal(res.fixture.sandboxExpectedCaps.launch.reason, 'steam_library_absent');
});

test('auditSteamBundleTexts rejects test App ID 480, steam_appid.txt, private keys, and developer host paths', () => {
  const sb = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/steam_bootstrap.gd'), 'utf8');
  const po = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/platform_overlay.gd'), 'utf8');
  const ep = fs.readFileSync(path.join(REPO_ROOT, 'godot/export_presets.cfg'), 'utf8');

  // 1. Test App ID 480
  const rAppId = auditSteamBundleTexts({
    steamBootstrapText: `${sb}\nconst steam_appid = 480\n`,
    platformOverlayText: po,
    exportPresetsText: ep,
  });
  assert.equal(rAppId.ok, false);
  assert.ok(rAppId.errors.some((e) => e.includes('480')));

  // 2. Bundled steam_appid.txt file
  const rFile = auditSteamBundleTexts({
    steamBootstrapText: sb,
    platformOverlayText: po,
    exportPresetsText: ep,
    bundledAppIdFileExists: true,
  });
  assert.equal(rFile.ok, false);
  assert.ok(rFile.errors.some((e) => e.includes('steam_appid.txt')));

  // 3. Private key leak
  const rKey = auditSteamBundleTexts({
    steamBootstrapText: sb,
    platformOverlayText: po,
    exportPresetsText: `${ep}\n-----BEGIN RSA PRIVATE KEY-----\n`,
  });
  assert.equal(rKey.ok, false);
  assert.ok(rKey.errors.some((e) => e.includes('private key')));

  // 4. Developer host path leak
  const rPath = auditSteamBundleTexts({
    steamBootstrapText: sb,
    platformOverlayText: `${po}\n# C:\\Users\\developer\\Desktop\\steam\n`,
    exportPresetsText: ep,
  });
  assert.equal(rPath.ok, false);
  assert.ok(rPath.errors.some((e) => e.includes('developer host path')));
});

test('r01b.json fixture exists and matches deterministic checkSteamCapabilities output', () => {
  assert.ok(fs.existsSync(DEFAULT_FIXTURE_PATH), 'rust/seed_core/fixtures/native/r01b.json must exist');
  const data = JSON.parse(fs.readFileSync(DEFAULT_FIXTURE_PATH, 'utf8'));
  assert.equal(data.ticket, 'R01B');
  assert.equal(data.auditOk, true);
  assert.equal(data.negativeGuards.testAppId480Rejected, true);
  assert.equal(data.negativeGuards.privateKeyRejected, true);
  assert.equal(data.negativeGuards.devHostPathRejected, true);

  const rerun = checkSteamCapabilities({ write: false });
  assert.equal(rerun.fixture.sha256, data.sha256);
});
