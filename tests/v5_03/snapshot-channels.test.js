import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  validateCaptureReceipt,
  validateWorldDumpIntegrity,
} from '../../scripts/engineering/render-r6-capture.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const GODOT_BIN = process.env.GODOT_BIN || 'godot';

function floatsFromRef(binBytes, ref) {
  assert.ok(ref && Number.isInteger(ref.off) && Number.isInteger(ref.count));
  assert.ok(ref.off >= 0 && ref.count > 0 && ref.off % 4 === 0);
  assert.ok(ref.off + ref.count * 4 <= binBytes.length);
  return new Float32Array(binBytes.buffer, binBytes.byteOffset + ref.off, ref.count);
}

function shouldSkipMissingGodot() {
  const probe = spawnSync(GODOT_BIN, ['--version'], { encoding: 'utf8' });
  if (probe.status === 0) return false;
  return !process.env.GODOT_BIN && probe.error?.code === 'ENOENT';
}

test('V5-03 Godot headless export + Node binary channel & integrity verification', async (t) => {
  if (shouldSkipMissingGodot()) {
    t.skip(`Skipping live Godot headless run because ${GODOT_BIN} binary is unavailable`);
    return;
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v5-03-channels-'));
  try {
    const res = spawnSync(
      GODOT_BIN,
      [
        '--headless',
        '--path',
        'godot',
        '--script',
        'res://tests/v5_03/headless_v5_03_snapshot_channels.gd',
        '--',
        '--out-dir',
        tmpDir,
      ],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    assert.equal(res.status, 0, `Godot test failed:\nSTDOUT:\n${res.stdout}\nSTDERR:\n${res.stderr}`);
    assert.match(res.stdout, /PASS headless_v5_03_snapshot_channels:/);
    assert.match(res.stdout, /orphan_delta=0, rid_delta=0/);

    const v2ShotDir = path.join(tmpDir, 'v2_channels');
    const { snapshot, dump, prov, binBytes, report } = validateCaptureReceipt(v2ShotDir);

    await t.test('100% of v2 surface meshes export CUSTOM2, UV2, raw linear COL4, binding index, and provenance', () => {
      assert.equal(report.ok, true);
      assert.equal(report.v2_surfaces_checked, 2);
      assert.equal(report.v2_surfaces_complete, 2);
      assert.equal(report.v2_completeness_rate, 1);
      assert.equal(dump.surface_channels_schema, 'seed_v5_surface_channels_v2');
      assert.equal(snapshot.surface_channels_schema, 'seed_v5_surface_channels_v2');
      assert.equal(prov.v2_surface_channel_stats.completeness_rate, 1);

      const patchMesh = dump.array_meshes.find((m) => m.name === 'SurfaceRelief');
      const streetMesh = dump.array_meshes.find((m) => m.name === 'StreetSurfaceV2');
      assert.ok(patchMesh, 'SurfaceRelief mesh exported');
      assert.ok(streetMesh, 'StreetSurfaceV2 mesh exported');

      assert.equal(patchMesh.mesh_source, 'surface_patch_streamer');
      assert.deepEqual(patchMesh.chunk_coord, [-22, -44]);
      assert.equal(patchMesh.surface_zone, 'carriageway');
      assert.equal(patchMesh.owner_id, 'surface_patch:-22,-44');
      assert.equal(patchMesh.material_source, 'real_array');

      assert.equal(streetMesh.mesh_source, 'street_builder');
      assert.deepEqual(streetMesh.chunk_coord, [-5, -11]);
      assert.equal(streetMesh.surface_zone, 'carriageway');
      assert.equal(streetMesh.owner_id, '50242');
      assert.equal(streetMesh.owner_numeric_id, 50242);
      assert.equal(streetMesh.material_source, 'fallback');

      const surf = patchMesh.surfaces[0];
      const binding = dump.material_bindings[surf.material_binding_index];
      assert.ok(binding, 'material_binding_index resolves in material_bindings[]');
      assert.equal(binding.material_key, surf.material_key);
      assert.equal(binding.material_source, 'real_array');

      const custom2 = floatsFromRef(binBytes, surf.custom2);
      assert.equal(custom2.length, 16);
      assert.ok(Math.abs(custom2[0] - 12.5) < 1e-5);
      assert.ok(Math.abs(custom2[1] - (-1.25)) < 1e-5);
      assert.ok(Math.abs(custom2[2] - 1.0) < 1e-5);
      assert.ok(Math.abs(custom2[3] - 2.0) < 1e-5);
      assert.ok(Math.abs(custom2[10] - 4.0) < 1e-5);

      const uv2 = floatsFromRef(binBytes, surf.uv2);
      assert.equal(uv2.length, 8);
      assert.ok(Math.abs(uv2[0] - 7.0) < 1e-5);
      assert.ok(Math.abs(uv2[1] - 10.0) < 1e-5);
      assert.ok(Math.abs(uv2[4] - 13.0) < 1e-5);
      assert.ok(Math.abs(uv2[5] - 14.0) < 1e-5);

      const col4 = floatsFromRef(binBytes, surf.col4);
      assert.equal(col4.length, 16);
      assert.ok(Math.abs(col4[0] - 0.51) <= 0.004);
      assert.ok(Math.abs(col4[1] - 0.48) <= 0.004);
      assert.ok(Math.abs(col4[2] - 0.44) <= 0.004);
      assert.ok(Math.abs(col4[3] - 0.25) <= 0.004);
      assert.ok(Math.abs(col4[15] - 0.37) <= 0.004);
    });

    await t.test('texture manifest hashes and complete scene_environment are exported', () => {
      const tmh = dump.surface_material_channels.texture_manifest_hashes;
      assert.equal(tmh.manifest_present, true);
      assert.match(tmh.manifest_sha256, /^[0-9a-f]{64}$/);
      assert.match(tmh.combined_sha256, /^[0-9a-f]{64}$/);
      assert.equal(tmh.layers.length, 24);

      const env = dump.scene_environment;
      assert.equal(env.sun.direction.length, 3);
      assert.equal(env.sun.color.length, 3);
      assert.ok(Math.abs(env.sun.energy - 1.75) < 1e-4);
      assert.equal(env.sky.top_color.length, 3);
      assert.equal(env.sky.horizon_color.length, 3);
      assert.equal(typeof env.wetness.wetness_global, 'number');
      assert.equal(env.aerial_fog.enabled, true);
      assert.ok(Math.abs(env.exposure.tonemap_exposure - 1.15) < 1e-4);
      assert.equal(env.local_fixtures.count, 2);
      assert.equal(env.local_fixtures.visible_count, 2);
    });

    await t.test('positive 3-ring horizon capture receipt passes validation', () => {
      const hzOkDir = path.join(tmpDir, 'hz_ok');
      const hzRes = validateCaptureReceipt(hzOkDir, {
        requireHorizonRings: true,
        expectedHorizonRings: 3,
        requireExportedHorizonMeshes: true,
      });
      assert.equal(hzRes.report.ok, true);
      assert.equal(hzRes.report.exported_horizon_meshes, 3);
    });

    await t.test('negative: failed horizon rebuild, empty horizon ring, and anchor mismatch are hard rejected on disk', () => {
      for (const badName of ['hz_fail', 'hz_empty', 'hz_drift']) {
        const badDir = path.join(tmpDir, badName);
        assert.throws(
          () => validateCaptureReceipt(badDir, { requireHorizonRings: true, expectedHorizonRings: 3 }),
          /not ok|rejected/i,
          `${badName} must be rejected`,
        );
        const badSnap = JSON.parse(fs.readFileSync(path.join(badDir, 'snapshot.json'), 'utf8'));
        const badProv = JSON.parse(fs.readFileSync(path.join(badDir, 'capture_provenance.json'), 'utf8'));
        assert.equal(badSnap.ok, false, `${badName} snapshot.ok must be false`);
        assert.equal(badProv.ok, false, `${badName} provenance.ok must be false`);
      }
    });

    await t.test('negative: truncated bin bytes, truncated custom2/uv2, missing provenance, and anchor mismatch fail validateWorldDumpIntegrity', () => {
      // 1. Truncated binary file
      const truncBinReport = validateWorldDumpIntegrity(dump, binBytes.subarray(0, binBytes.length - 16));
      assert.equal(truncBinReport.ok, false);
      assert.ok(truncBinReport.errors.some((e) => e.code === 'truncated_attribute_array'));

      // 2. Truncated custom2 count
      const badCustom2 = structuredClone(dump);
      badCustom2.array_meshes.find((m) => m.name === 'SurfaceRelief').surfaces[0].custom2.count -= 4;
      const badC2Report = validateWorldDumpIntegrity(badCustom2, binBytes);
      assert.equal(badC2Report.ok, false);
      assert.ok(badC2Report.errors.some((e) => e.code === 'truncated_attribute_array'));

      // 3. Missing provenance field on v2 mesh
      const badProvDump = structuredClone(dump);
      badProvDump.array_meshes.find((m) => m.name === 'SurfaceRelief').owner_id = '';
      const badProvReport = validateWorldDumpIntegrity(badProvDump, binBytes);
      assert.equal(badProvReport.ok, false);
      assert.ok(badProvReport.errors.some((e) => e.code === 'missing_mesh_provenance'));

      // 4. Empty horizon ring injected into valid dump
      const emptyHzDump = structuredClone(dump);
      emptyHzDump.live_scene_audit.horizon_rings_api_active = true;
      emptyHzDump.live_scene_audit.horizon = {
        expected_rings: 3,
        live_ring_count: 2,
        live_triangles: 1000,
        empty_rings: [2],
        anchor_drift_m: 0.0,
      };
      const emptyHzReport = validateWorldDumpIntegrity(emptyHzDump, binBytes, { requireHorizonRings: true });
      assert.equal(emptyHzReport.ok, false);
      assert.ok(emptyHzReport.errors.some((e) => e.code === 'empty_horizon_ring'));

      // 5. Anchor mismatch injected into valid dump
      const driftHzDump = structuredClone(dump);
      driftHzDump.live_scene_audit.horizon_rings_api_active = true;
      driftHzDump.live_scene_audit.horizon = {
        expected_rings: 3,
        live_ring_count: 3,
        live_triangles: 1000,
        empty_rings: [],
        anchor_drift_m: 12.25,
      };
      const driftHzReport = validateWorldDumpIntegrity(driftHzDump, binBytes, { requireHorizonRings: true });
      assert.equal(driftHzReport.ok, false);
      assert.ok(driftHzReport.errors.some((e) => e.code === 'horizon_anchor_mismatch'));
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
