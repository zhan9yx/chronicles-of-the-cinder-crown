import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_MAX_HORIZON_ANCHOR_DRIFT_M = 0.5;

function validateSpan(ref, binLength, expectedCount, required, channel, errors) {
  if (!ref || typeof ref !== 'object') {
    if (required) errors.push({ code: 'truncated_attribute_array', channel, detail: 'missing_span_object' });
    return !required;
  }
  const off = Number(ref.off ?? -1);
  const count = Number(ref.count ?? 0);
  if (count === 0 && off < 0) {
    if (required) errors.push({ code: 'truncated_attribute_array', channel, detail: 'empty_required_span' });
    return !required;
  }
  if (!Number.isInteger(off) || !Number.isInteger(count) || off < 0 || count <= 0 || (off % 4) !== 0) {
    errors.push({ code: 'truncated_attribute_array', channel, detail: 'invalid_offset_or_count', off, count });
    return false;
  }
  if (expectedCount > 0 && count !== expectedCount) {
    errors.push({ code: 'truncated_attribute_array', channel, detail: 'count_mismatch', expected: expectedCount, actual: count });
    return false;
  }
  if (off + count * 4 > binLength) {
    errors.push({ code: 'truncated_attribute_array', channel, detail: 'span_exceeds_bin_bytes', off, count, bin_bytes: binLength });
    return false;
  }
  return true;
}

/**
 * Validate a serialized world_dump.json + world_dump.bin pair for V5-03 integrity:
 * - No truncated or out-of-bounds vertex/attribute/index/instance spans
 * - 100% completeness for v2 surface meshes (custom2, uv2, raw col4, material_binding_index, provenance)
 * - Post-rebuild horizon ring count, non-empty rings, and anchor match
 * - Complete scene environment and surface material channel metadata
 */
export function validateWorldDumpIntegrity(dump, binBytes, opts = {}) {
  const errors = [];
  const binLength = binBytes?.byteLength ?? binBytes?.length ?? 0;
  const maxAnchorDriftM = Number(opts.maxHorizonAnchorDriftM ?? DEFAULT_MAX_HORIZON_ANCHOR_DRIFT_M);

  if (!dump || typeof dump !== 'object') {
    return { ok: false, errors: [{ code: 'invalid_dump_payload', detail: 'non_object_dump' }] };
  }
  if (dump.ok === false) {
    errors.push({ code: 'dump_marked_not_ok', detail: 'world_dump.ok is false' });
  }
  if (dump.capture_validation && dump.capture_validation.ok === false) {
    errors.push({
      code: 'exporter_validation_failed',
      errors: dump.capture_validation.errors ?? [],
    });
  }

  const arrayMeshes = Array.isArray(dump.array_meshes) ? dump.array_meshes : [];
  const bindings = Array.isArray(dump.material_bindings) ? dump.material_bindings : [];
  let exportedTerrainMeshes = 0;
  let exportedHorizonMeshes = 0;
  let v2SurfacesChecked = 0;
  let v2SurfacesComplete = 0;

  for (const mesh of arrayMeshes) {
    if (!mesh || typeof mesh !== 'object') continue;
    if (mesh.category === 'terrain') exportedTerrainMeshes += 1;
    if (mesh.category === 'horizon') exportedHorizonMeshes += 1;

    const surfaces = Array.isArray(mesh.surfaces) ? mesh.surfaces : [];
    for (let si = 0; si < surfaces.length; si += 1) {
      const surf = surfaces[si];
      const prefix = `${mesh.node_path ?? mesh.name ?? 'mesh'}[${si}]`;
      const posCount = Number(surf?.pos?.count ?? 0);
      if (!Number.isInteger(posCount) || posCount <= 0 || (posCount % 3) !== 0) {
        errors.push({ code: 'truncated_attribute_array', channel: `${prefix}.pos`, detail: 'invalid_vertex_count', count: posCount });
        continue;
      }
      const vCount = posCount / 3;
      validateSpan(surf.pos, binLength, vCount * 3, true, `${prefix}.pos`, errors);
      validateSpan(surf.nrm, binLength, vCount * 3, false, `${prefix}.nrm`, errors);
      validateSpan(surf.uv, binLength, vCount * 2, false, `${prefix}.uv`, errors);
      validateSpan(surf.uv2, binLength, vCount * 2, false, `${prefix}.uv2`, errors);
      validateSpan(surf.col, binLength, vCount * 3, false, `${prefix}.col`, errors);
      validateSpan(surf.col4, binLength, vCount * 4, false, `${prefix}.col4`, errors);
      validateSpan(surf.custom0, binLength, vCount * 4, false, `${prefix}.custom0`, errors);
      validateSpan(surf.custom1, binLength, vCount * 4, false, `${prefix}.custom1`, errors);
      validateSpan(surf.custom2, binLength, vCount * 4, false, `${prefix}.custom2`, errors);
      const idxCount = Number(surf?.idx?.count ?? 0);
      if (idxCount > 0) {
        if ((idxCount % 3) !== 0) {
          errors.push({ code: 'truncated_attribute_array', channel: `${prefix}.idx`, detail: 'index_count_not_div3', count: idxCount });
        } else {
          validateSpan(surf.idx, binLength, idxCount, true, `${prefix}.idx`, errors);
        }
      }

      if (surf.is_v2_surface || surf.has_v2_surface_channels) {
        v2SurfacesChecked += 1;
        const okC2 = validateSpan(surf.custom2, binLength, vCount * 4, true, `${prefix}.custom2(v2)`, errors);
        const okU2 = validateSpan(surf.uv2, binLength, vCount * 2, true, `${prefix}.uv2(v2)`, errors);
        const okC4 = validateSpan(surf.col4, binLength, vCount * 4, true, `${prefix}.col4(v2)`, errors);
        const bIdx = Number(surf.material_binding_index ?? -1);
        const okBind = Number.isInteger(bIdx) && bIdx >= 0 && (bindings.length === 0 || bIdx < bindings.length);
        if (!okBind) {
          errors.push({ code: 'missing_material_binding_index', channel: prefix, material_binding_index: bIdx });
        }
        const okProv = typeof mesh.mesh_source === 'string' && mesh.mesh_source.length > 0
          && Array.isArray(mesh.chunk_coord) && mesh.chunk_coord.length === 2
          && typeof mesh.surface_zone === 'string' && mesh.surface_zone.length > 0
          && typeof mesh.owner_id === 'string' && mesh.owner_id.length > 0;
        if (!okProv) {
          errors.push({ code: 'missing_mesh_provenance', channel: prefix });
        }
        if (okC2 && okU2 && okC4 && okBind && okProv) {
          v2SurfacesComplete += 1;
        }
      }
    }
  }

  for (const mm of dump.multimeshes ?? []) {
    const cnt = Number(mm?.count ?? 0);
    const mp = mm?.node_path ?? mm?.name ?? 'multimesh';
    if (cnt > 0) {
      validateSpan(mm.xforms, binLength, cnt * 12, true, `${mp}.xforms`, errors);
      validateSpan(mm.cols, binLength, cnt * 3, false, `${mp}.cols`, errors);
      validateSpan(mm.cols_rgba, binLength, cnt * 4, false, `${mp}.cols_rgba`, errors);
      validateSpan(mm.custom_data, binLength, cnt * 4, false, `${mp}.custom_data`, errors);
    }
  }
  for (const ig of dump.instanced_glb_batches ?? []) {
    const cnt = Number(ig?.count ?? 0);
    const igp = ig?.geometry_instance_id ?? ig?.asset_id ?? 'instanced_glb';
    if (cnt > 0) {
      validateSpan(ig.xforms, binLength, cnt * 12, true, `${igp}.xforms`, errors);
      validateSpan(ig.instance_custom?.bin_ref, binLength, cnt * 4, false, `${igp}.custom`, errors);
      validateSpan(ig.instance_custom?.colors_rgba_ref, binLength, cnt * 4, false, `${igp}.colors_rgba`, errors);
    }
  }

  const prov = dump.capture_provenance ?? {};
  const settle = prov.stream_settle ?? {};
  const hzRebuild = settle.horizon_rebuild ?? {};
  const liveAudit = dump.live_scene_audit ?? {};
  const liveHz = liveAudit.horizon ?? {};
  const requireHz = Boolean(opts.requireHorizonRings)
    || Boolean(hzRebuild.attempted)
    || Boolean(liveAudit.horizon_rings_api_active);

  if (requireHz) {
    const expectedRings = Number(opts.expectedHorizonRings ?? hzRebuild.expected_rings ?? liveHz.expected_rings ?? 3) || 3;
    if (hzRebuild.attempted && hzRebuild.ok === false) {
      errors.push({
        code: 'horizon_rebuild_failed',
        detail: hzRebuild.error ?? 'rebuild_returned_not_ok',
      });
    }
    const liveRings = Number(liveHz.live_ring_count ?? hzRebuild.live_ring_count ?? settle.horizon_rings ?? 0);
    const liveTris = Number(liveHz.live_triangles ?? hzRebuild.live_triangles ?? settle.horizon_tris ?? 0);
    const emptyRings = Array.isArray(liveHz.empty_rings) ? liveHz.empty_rings : (Array.isArray(hzRebuild.empty_rings) ? hzRebuild.empty_rings : []);
    if (liveRings < expectedRings || liveTris <= 0 || emptyRings.length > 0) {
      errors.push({
        code: 'empty_horizon_ring',
        expected_rings: expectedRings,
        live_ring_count: liveRings,
        live_triangles: liveTris,
        empty_rings: emptyRings,
      });
    }
    if (settle.horizon_rings !== undefined && Number(settle.horizon_rings) !== liveRings) {
      errors.push({
        code: 'horizon_ring_count_mismatch',
        settle_horizon_rings: Number(settle.horizon_rings),
        live_ring_count: liveRings,
      });
    }
    const anchorDrift = Number(liveHz.anchor_drift_m ?? hzRebuild.anchor_drift_m ?? 0);
    if (!Number.isFinite(anchorDrift) || anchorDrift > maxAnchorDriftM) {
      errors.push({
        code: 'horizon_anchor_mismatch',
        anchor_drift_m: anchorDrift,
        max_allowed_m: maxAnchorDriftM,
      });
    }
    const inFrustumHz = Number(liveAudit.live_horizon_in_frustum ?? 0);
    if (exportedHorizonMeshes < inFrustumHz) {
      errors.push({
        code: 'exported_horizon_mesh_mismatch',
        exported_horizon_meshes: exportedHorizonMeshes,
        live_horizon_in_frustum: inFrustumHz,
      });
    }
    if (opts.requireExportedHorizonMeshes && exportedHorizonMeshes <= 0) {
      errors.push({
        code: 'missing_exported_horizon_meshes',
        exported_horizon_meshes: exportedHorizonMeshes,
      });
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    exported_terrain_meshes: exportedTerrainMeshes,
    exported_horizon_meshes: exportedHorizonMeshes,
    v2_surfaces_checked: v2SurfacesChecked,
    v2_surfaces_complete: v2SurfacesComplete,
    v2_completeness_rate: v2SurfacesChecked <= 0 ? 1 : v2SurfacesComplete / v2SurfacesChecked,
    bin_bytes: binLength,
  };
}

/**
 * Validate a captured shot directory on disk (snapshot.json, world_dump.json,
 * world_dump.bin, capture_provenance.json). Throws AssertionError on any defect.
 */
export function validateCaptureReceipt(shotDir, opts = {}) {
  const snapshotPath = path.join(shotDir, 'snapshot.json');
  const dumpPath = path.join(shotDir, 'world_dump.json');
  const binPath = path.join(shotDir, 'world_dump.bin');
  const provPath = path.join(shotDir, 'capture_provenance.json');
  for (const file of [snapshotPath, dumpPath, binPath, provPath]) {
    assert(fs.existsSync(file), `Missing capture receipt file: ${file}`);
  }
  const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
  const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf8'));
  const prov = JSON.parse(fs.readFileSync(provPath, 'utf8'));
  const binBytes = fs.readFileSync(binPath);

  assert.equal(snapshot.ok, true, `Snapshot marked not ok in ${shotDir}`);
  assert.notEqual(prov.ok, false, `Capture provenance marked not ok in ${shotDir}`);
  assert.equal(prov.files?.bin_bytes, binBytes.length, `Binary byte length mismatch in ${shotDir}`);

  const report = validateWorldDumpIntegrity(dump, binBytes, opts);
  assert.equal(report.ok, true, `Capture receipt rejected for ${shotDir}: ${JSON.stringify(report.errors)}`);
  return { snapshot, dump, prov, binBytes, report };
}

// A GDScript runtime error does not necessarily make Godot exit nonzero.
// Require this run's completion messages even when snapshots already exist.
export async function captureHeadless(options, receipts) {
  const child = spawn(process.env.GODOT_BIN || 'godot', ['--headless', '--path', 'godot', ...options], {
    cwd: fileURLToPath(new URL('../../', import.meta.url)), stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  let err = '';
  child.stdout.setEncoding('utf8').on('data', text => { process.stdout.write(text); out += text; });
  child.stderr.setEncoding('utf8').on('data', text => { process.stderr.write(text); err += text; });
  const [status, signal] = await once(child, 'close');
  assert.equal(status, 0, 'Godot failed: ' + (signal ?? status));
  // macOS certificate discovery can fail in this sandbox before scene startup.
  const diagnostics = err.replace(/^ERROR: Condition "ret != noErr" is true\. Returning: ""\r?\n\s+at: get_system_ca_certificates \(platform\/macos\/os_macos\.mm:\d+\)$/gm, '');
  assert.doesNotMatch(diagnostics, /^(?:SCRIPT )?ERROR:/m, 'Godot reported capture errors');
  assert.doesNotMatch(out + '\n' + diagnostics, /^(?:V07_CAPTURE_REJECTED|R6_CAPTURE_REJECTED|R6_CAPTURE_FAILED|R6_CAPTURE_UNSETTLED)\b/m, 'Godot rejected capture integrity');
  for (const receipt of receipts) {
    assert(out.split('\n').some(line => line.startsWith(receipt + ' ')), 'Missing capture receipt: ' + receipt);
  }
  const outDirIdx = options.indexOf('--out-dir');
  const outDir = outDirIdx >= 0 && outDirIdx + 1 < options.length ? options[outDirIdx + 1] : null;
  if (outDir) {
    for (const receipt of receipts) {
      if (receipt.startsWith('R6_CAPTURE_OK ')) {
        const shotId = receipt.slice('R6_CAPTURE_OK '.length).trim();
        if (shotId && fs.existsSync(path.join(outDir, shotId, 'world_dump.json'))) {
          validateCaptureReceipt(path.join(outDir, shotId), {
            requireHorizonRings: true,
            expectedHorizonRings: 3,
            requireExportedHorizonMeshes: shotId === 'macro_near' || shotId === 'macro_far',
          });
        }
      }
    }
  }
}
