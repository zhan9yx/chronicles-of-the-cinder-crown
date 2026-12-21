#!/usr/bin/env node
/**
 * @file scripts/engineering/check-demo-asset-coverage.mjs
 * Automated Demo Asset Coverage & Primitive-Box Extinction Gate (V03-B+C).
 *
 * Inspects a live runtime scene snapshot JSON produced by
 * `godot/scripts/seed_scene_snapshot_exporter.gd` AND/OR
 * `godot/assets/catalog/catalog_manifest.json` + `godot/scripts/` + `godot/scenes/`
 * to produce a crisp pass/fail audit enforcing Astra's v0.3 rules:
 *   1. Zero disallowed BoxMesh / CylinderMesh / SphereMesh / CapsuleMesh / PrismMesh
 *      inside the Hydro-Mill Vertical Slice (x: -380..-260, z: -545..-420).
 *   2. Zero disallowed primitive meshes inside FirstPersonViewmodelRoot.
 *   3. Exact real-asset coverage ratios:
 *      - Total catalog .glbs baked vs hydrated in live scene (single + MultiMesh)
 *      - Tree / flora real .glb count vs procedural count
 *      - Real vessel .glb count vs procedural hull count
 *      - Real 1P weapon/tool coverage (X / 8 slots) + 1P sculpted hands check
 *      - Zero LOD multi-vis anomalies
 *      - Honest L2 unsupported_effects[] disclosure
 *   4. Freeport UI compliance check:
 *      - Zero UI blur shaders / BackBufferCopy backdrop blur
 *      - Zero fixed-height Label overflow/clipping traps
 *      - Freeport at Sundown theme detection
 *
 * Usage:
 *   node scripts/engineering/check-demo-asset-coverage.mjs \
 *     --snapshot /tmp/v03_snapshot_test.json --report-only
 *   node scripts/engineering/check-demo-asset-coverage.mjs \
 *     --snapshot /tmp/v03_snapshot_test.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const DEFAULT_VERTICAL_SLICE = Object.freeze({
  name: 'hydro_mill_vertical_slice',
  x_min: -380.0,
  x_max: -260.0,
  z_min: -545.0,
  z_max: -420.0,
});

export const BANNED_PRIMITIVE_TYPES = Object.freeze([
  'BoxMesh',
  'CylinderMesh',
  'SphereMesh',
  'CapsuleMesh',
  'PrismMesh',
]);

export const REQUIRED_HOTBAR_SLOTS = Object.freeze([
  { slot: 1, item_id: 'sword', label: 'Longsword' },
  { slot: 2, item_id: 'bucket', label: 'Oak Bucket' },
  { slot: 3, item_id: 'water_staff', label: 'Water Staff' },
  { slot: 4, item_id: 'fire_staff', label: 'Fire Staff' },
  { slot: 5, item_id: 'pickaxe', label: 'Pickaxe' },
  { slot: 6, item_id: 'ration', label: 'Ration' },
  { slot: 7, item_id: 'lantern', label: 'Lantern' },
  { slot: 8, item_id: 'map', label: 'World Map' },
]);

const UI_SCRIPTS_TO_SCAN = Object.freeze([
  'godot/scripts/seed_hud.gd',
  'godot/scripts/seed_game_panels.gd',
  'godot/scripts/launch_menu.gd',
  'godot/scripts/encounter_hud.gd',
  'godot/scripts/freeport_theme.gd',
  'godot/themes/freeport_sundown_theme.gd',
]);

const RUNTIME_PRIMITIVE_SCAN_FILES = Object.freeze([
  'godot/scenes/seed_world_main.tscn',
  'godot/scripts/seed_world_main.gd',
  'godot/scripts/player_controller.gd',
  'godot/scripts/waterwheel_rig.gd',
  'godot/scripts/bucket_controller.gd',
  'godot/scripts/seed_vessel_wind_rig.gd',
  'godot/scripts/seed_micro_landscape_runtime.gd',
  'godot/scripts/seed_terrain_streamer.gd',
  'godot/scripts/seed_city_dresser.gd',
  'godot/scripts/seed_station_craft_economy.gd',
  'godot/scripts/seed_destruction_fire_runtime.gd',
  'godot/scripts/seed_dungeon_delve_runtime.gd',
]);

function roundPct(num, den) {
  if (!den || den <= 0) return 0;
  return Math.round((num / den) * 1000) / 10;
}

function pointInSlice(pos, slice) {
  if (!Array.isArray(pos) || pos.length < 3) return false;
  const x = Number(pos[0]);
  const z = Number(pos[2]);
  return x >= slice.x_min && x <= slice.x_max && z >= slice.z_min && z <= slice.z_max;
}

function entryInSlice(entry, slice) {
  if (typeof entry?.in_vertical_slice === 'boolean' && slice === DEFAULT_VERTICAL_SLICE) {
    return entry.in_vertical_slice;
  }
  const pos = entry?.world_pos;
  const sz = entry?.size_m;
  if (Array.isArray(pos) && pos.length >= 3) {
    const hx = Array.isArray(sz) && sz.length >= 3 ? Math.abs(Number(sz[0])) * 0.5 : 0;
    const hz = Array.isArray(sz) && sz.length >= 3 ? Math.abs(Number(sz[2])) * 0.5 : 0;
    const x = Number(pos[0]);
    const z = Number(pos[2]);
    return (
      x + hx >= slice.x_min
      && x - hx <= slice.x_max
      && z + hz >= slice.z_min
      && z - hz <= slice.z_max
    );
  }
  return Boolean(entry?.in_vertical_slice);
}

/**
 * Inspect catalog_manifest.json (and fallback m1_samples/spike) on disk.
 */
export function auditCatalog(repoRoot = REPO_ROOT, catalogPathOverride = '') {
  const catalogPath = catalogPathOverride
    ? path.resolve(catalogPathOverride)
    : path.join(repoRoot, 'godot', 'assets', 'catalog', 'catalog_manifest.json');
  const m1ManifestPath = path.join(repoRoot, 'godot', 'assets', 'm1_samples', 'manifest.json');

  const result = {
    catalog_manifest_path: catalogPath,
    catalog_manifest_exists: false,
    catalog_entry_count: 0,
    catalog_categories: {},
    catalog_glb_files_verified: 0,
    catalog_glb_files_missing: 0,
    m1_sample_glb_count: 0,
    spike_glb_count: 0,
    flora_catalog_count: 0,
    vessel_catalog_count: 0,
    weapon_catalog_count: 0,
    entry_ids: [],
  };

  const countDirGlbs = (dirPath) => {
    if (!fs.existsSync(dirPath)) return 0;
    let c = 0;
    for (const f of fs.readdirSync(dirPath)) {
      if (f.endsWith('.glb')) c += 1;
    }
    return c;
  };

  result.m1_sample_glb_count = countDirGlbs(path.join(repoRoot, 'godot', 'assets', 'm1_samples'));
  result.spike_glb_count = countDirGlbs(path.join(repoRoot, 'godot', 'assets', 'spike'));

  const inspectManifest = (mPath, isPrimary) => {
    if (!fs.existsSync(mPath)) return;
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(mPath, 'utf8'));
    } catch {
      return;
    }
    const baseDir = path.dirname(mPath);
    const raw = parsed.entries ?? parsed.assets ?? parsed.items ?? [];
    const list = Array.isArray(raw)
      ? raw
      : (raw && typeof raw === 'object' ? Object.entries(raw).map(([k, v]) => ({ entryId: k, ...(v || {}) })) : []);

    if (isPrimary) {
      result.catalog_manifest_exists = true;
    }
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const eid = String(item.entryId || item.entry_id || item.id || '').trim();
      if (!eid) continue;
      const cat = String(item.category || 'unknown').toLowerCase();
      if (isPrimary) {
        result.catalog_entry_count += 1;
        result.catalog_categories[cat] = (result.catalog_categories[cat] || 0) + 1;
        result.entry_ids.push(eid);
        const glbRel = String(item.files?.glb || item.glbPath || item.glb || `${eid}.glb`);
        const glbFull = glbRel.startsWith('res://')
          ? path.join(repoRoot, 'godot', glbRel.slice('res://'.length))
          : (path.isAbsolute(glbRel) ? glbRel : path.join(baseDir, glbRel));
        if (fs.existsSync(glbFull)) result.catalog_glb_files_verified += 1;
        else result.catalog_glb_files_missing += 1;
      }
      const lower = `${eid} ${cat}`.toLowerCase();
      if (/flora|tree|pine|birch|willow|shrub|fern|bush|cypress/.test(lower)) {
        result.flora_catalog_count += 1;
      }
      if (/vessel|ship|boat|brigantine|galleon|ferry|skiff|cog/.test(lower)) {
        result.vessel_catalog_count += 1;
      }
      if (/wpn_|wep_|sword|axe|staff|pickaxe|hammer|bow|lantern|bucket/.test(lower)) {
        result.weapon_catalog_count += 1;
      }
    }
  };

  inspectManifest(catalogPath, true);
  if (!result.catalog_manifest_exists) {
    inspectManifest(m1ManifestPath, false);
  }
  result.entry_ids.sort();
  return result;
}

/**
 * Scan Godot runtime scripts & scenes for static PrimitiveMesh allocations and UI compliance.
 */
export function auditGodotSources(repoRoot = REPO_ROOT) {
  const primitiveHits = [];
  const primitiveCountsByFile = {};
  const uiBlurViolations = [];
  const uiFixedHeightLabelWarnings = [];
  const uiThemeSignals = {
    freeport_theme_script_exists: fs.existsSync(path.join(repoRoot, 'godot', 'themes', 'freeport_sundown_theme.gd'))
      || fs.existsSync(path.join(repoRoot, 'godot', 'scripts', 'freeport_theme.gd')),
    freeport_theme_references: 0,
    legacy_glass_style_references: 0,
  };

  const primRegex = /\b(BoxMesh|CylinderMesh|SphereMesh|CapsuleMesh|PrismMesh)\b/g;

  for (const rel of RUNTIME_PRIMITIVE_SCAN_FILES) {
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) continue;
    const lines = fs.readFileSync(abs, 'utf8').split(/\r?\n/);
    let fileCount = 0;
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const trimmed = line.trim();
      // Skip GDScript comments
      if (trimmed.startsWith('#')) continue;
      // Only count actual instantiation or scene sub_resource definitions
      const isInstantiation = /\.(new)\s*\(/.test(line) || /sub_resource\s+type="(BoxMesh|CylinderMesh|SphereMesh|CapsuleMesh|PrismMesh)"/.test(line);
      if (!isInstantiation) continue;
      const matches = line.match(primRegex);
      if (matches && matches.length > 0) {
        fileCount += matches.length;
        primitiveHits.push({
          file: rel,
          line: i + 1,
          mesh_type: matches[0],
          snippet: trimmed.slice(0, 110),
        });
      }
    }
    if (fileCount > 0) {
      primitiveCountsByFile[rel] = fileCount;
    }
  }

  for (const rel of UI_SCRIPTS_TO_SCAN) {
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) continue;
    const content = fs.readFileSync(abs, 'utf8');
    const lines = content.split(/\r?\n/);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const trimmed = line.trim();
      if (trimmed.startsWith('#')) continue;

      // Freeport UI compliance: zero backdrop blur / BackBufferCopy / glass blur shaders
      if (/\bBackBufferCopy\b|hint_screen_texture|SCREEN_TEXTURE|backdrop_blur|glass_blur|\bblur_radius\b|\bblur_amount\b/i.test(line)) {
        uiBlurViolations.push({
          file: rel,
          line: i + 1,
          reason: 'forbidden_ui_blur_or_backdrop_pass',
          snippet: trimmed.slice(0, 110),
        });
      }

      // Fixed-height Label trap check: Label setting explicit non-zero custom_minimum_size.y
      if (/label.*custom_minimum_size\s*=\s*Vector2\(\s*[^,]+,\s*([1-9]\d*(?:\.\d+)?)\s*\)/i.test(line)) {
        uiFixedHeightLabelWarnings.push({
          file: rel,
          line: i + 1,
          reason: 'fixed_height_label_custom_minimum_size',
          snippet: trimmed.slice(0, 110),
        });
      }
      if (/label.*clip_text\s*=\s*true/i.test(line)) {
        uiFixedHeightLabelWarnings.push({
          file: rel,
          line: i + 1,
          reason: 'clipped_label_text_overflow_risk',
          snippet: trimmed.slice(0, 110),
        });
      }

      if (/FreeportTheme|FreeportSundownTheme|freeport_theme|freeport_sundown_theme/.test(line)) {
        uiThemeSignals.freeport_theme_references += 1;
      }
      if (/_make_glass_style/.test(line)) {
        uiThemeSignals.legacy_glass_style_references += 1;
      }
    }
  }

  return {
    scanned_runtime_files: RUNTIME_PRIMITIVE_SCAN_FILES.length,
    static_primitive_instantiations_total: primitiveHits.length,
    static_primitive_counts_by_file: primitiveCountsByFile,
    static_primitive_hits: primitiveHits,
    ui_blur_violations: uiBlurViolations,
    ui_fixed_height_label_warnings: uiFixedHeightLabelWarnings,
    ui_theme_signals: uiThemeSignals,
  };
}

/**
 * Audit a live runtime scene snapshot JSON produced by SeedSceneSnapshotExporter.
 */
export function auditSnapshot(snapshot, sliceBounds = DEFAULT_VERTICAL_SLICE, catalogAudit = null) {
  if (!snapshot || typeof snapshot !== 'object') {
    throw new Error('Snapshot JSON must be a valid object');
  }

  const schema = String(snapshot.schema || '');
  const provenance = snapshot.provenance || {};
  const camera = snapshot.camera || {};
  const lighting = snapshot.lighting_and_atmosphere || {};
  const glbInstances = Array.isArray(snapshot.glb_instances) ? snapshot.glb_instances : [];
  const mmBatches = Array.isArray(snapshot.multimesh_batches) ? snapshot.multimesh_batches : [];
  const dynSurfaces = Array.isArray(snapshot.dynamic_surfaces) ? snapshot.dynamic_surfaces : [];
  const fallbackInstances = Array.isArray(snapshot.fallback_instances) ? snapshot.fallback_instances : [];
  const viewmodel = snapshot.first_person_viewmodel || {};
  const hud = snapshot.hud_snapshot || {};
  const primAudit = snapshot.primitive_mesh_audit || {};
  const primEntries = Array.isArray(primAudit.entries) ? primAudit.entries : [];
  const unsupportedEffects = Array.isArray(snapshot.unsupported_effects) ? snapshot.unsupported_effects : [];
  const cov = snapshot.coverage_metrics || {};

  // 1. Primitive-Box Extinction audit inside Hydro-Mill Vertical Slice & FirstPersonViewmodelRoot
  const disallowedInSlice = [];
  const disallowedInViewmodel = [];
  const disallowedElsewhere = [];
  const allowedPrimitives = [];
  const countsByType = {};
  for (const t of BANNED_PRIMITIVE_TYPES) countsByType[t] = 0;

  for (const e of primEntries) {
    const mtype = String(e.mesh_type || 'BoxMesh');
    const ic = Math.max(1, Number(e.instance_count || 1));
    if (Object.prototype.hasOwnProperty.call(countsByType, mtype)) {
      countsByType[mtype] += ic;
    } else {
      countsByType[mtype] = ic;
    }

    if (e.allowed === true) {
      allowedPrimitives.push(e);
      continue;
    }

    const inVm = Boolean(e.in_viewmodel) || String(e.node_path || '').includes('FirstPersonViewmodelRoot');
    const inSlice = entryInSlice(e, sliceBounds);
    if (inVm) disallowedInViewmodel.push(e);
    if (inSlice) disallowedInSlice.push(e);
    if (!inVm && !inSlice) disallowedElsewhere.push(e);
  }

  // 2. Real-Asset Coverage Ratios
  const uniqueHydratedIds = new Set();
  let glbVisibleCount = 0;
  let glbInSliceCount = 0;
  let treeFloraRealCount = 0;
  let treeFloraProceduralCount = 0;
  let realVesselCount = Number(cov.real_vessel_count ?? 0);
  let proceduralVesselCount = Number(cov.procedural_vessel_count ?? 0);
  let lodMultiVisCount = 0;

  for (const inst of glbInstances) {
    if (inst.asset_id) uniqueHydratedIds.add(String(inst.asset_id));
    if (inst.visible_in_tree !== false) glbVisibleCount += 1;
    if (inst.in_vertical_slice) glbInSliceCount += 1;
    if (inst.lod_multi_vis) lodMultiVisCount += 1;
    if (inst.category_hint === 'flora' || inst.category_hint === 'tree') {
      treeFloraRealCount += 1;
    }
  }

  let mmTotalInstances = 0;
  let mmRealGlbInstances = 0;
  let mmProceduralInstances = 0;
  let mmInSliceInstances = 0;
  for (const b of mmBatches) {
    const cnt = Number(b.instance_count || 0);
    mmTotalInstances += cnt;
    mmInSliceInstances += Number(b.in_slice_instance_count || 0);
    const hasRealGlb = Boolean(b.glb_path) && b.hydrated_from !== 'fallback' && b.hydrated_from !== 'procedural_array_mesh' && b.hydrated_from !== 'primitive_mesh';
    if (hasRealGlb) {
      mmRealGlbInstances += cnt;
      if (b.asset_id) uniqueHydratedIds.add(String(b.asset_id));
      if (b.category_hint === 'flora' || b.category_hint === 'tree') {
        treeFloraRealCount += cnt;
      }
    } else {
      mmProceduralInstances += cnt;
      if (b.category_hint === 'flora' || b.category_hint === 'tree') {
        treeFloraProceduralCount += cnt;
      }
    }
  }

  // Use snapshot's aggregate counters if higher (handles custom rigs)
  if (typeof cov.tree_flora_real_glb_count === 'number') {
    treeFloraRealCount = Math.max(treeFloraRealCount, cov.tree_flora_real_glb_count);
  }
  if (typeof cov.tree_flora_procedural_count === 'number') {
    treeFloraProceduralCount = Math.max(treeFloraProceduralCount, cov.tree_flora_procedural_count);
  }

  const totalCatalogOnDisk = catalogAudit
    ? (catalogAudit.catalog_manifest_exists ? catalogAudit.catalog_entry_count : catalogAudit.m1_sample_glb_count)
    : Number(cov.catalog_manifest_entry_count || cov.scanned_glb_files_on_disk || 0);
  const totalRealGlbDraws = glbInstances.length + mmRealGlbInstances;
  const totalHydrationAttempts = glbInstances.length + fallbackInstances.length;
  const realHydrationRatioPct = totalHydrationAttempts > 0
    ? roundPct(glbInstances.length, totalHydrationAttempts)
    : (glbInstances.length > 0 ? 100.0 : 0.0);

  // 3. First-Person 8-Slot Coverage
  const slotCoverage = Array.isArray(viewmodel.slot_coverage) ? viewmodel.slot_coverage : [];
  let fpRealSlotCount = 0;
  const fpSlotSummary = REQUIRED_HOTBAR_SLOTS.map((req) => {
    const found = slotCoverage.find((s) => Number(s.slot) === req.slot || s.item_id === req.item_id);
    const usesReal = Boolean(found?.uses_real_glb);
    if (usesReal) fpRealSlotCount += 1;
    return {
      slot: req.slot,
      item_id: req.item_id,
      status: usesReal ? 'REAL_GLB' : (found?.primitive_mesh_count > 0 ? 'PRIMITIVE_PLACEHOLDER' : 'MISSING'),
      glb_path: found?.glb_path || '',
      asset_id: found?.asset_id || '',
      primitive_mesh_count: Number(found?.primitive_mesh_count || 0),
    };
  });
  const fpHandsRealGlb = Boolean(viewmodel.fp_hands_glb && String(viewmodel.fp_hands_glb).trim().length > 0);

  // 4. Dynamic Surface Shader Role Breakdown
  const shaderRoleCounts = {};
  for (const ds of dynSurfaces) {
    const role = String(ds.shader_role || 'unknown');
    shaderRoleCounts[role] = (shaderRoleCounts[role] || 0) + 1;
  }

  // 5. Freeport UI Compliance Check from live snapshot
  const uiAudit = hud.ui_layout_audit || {};
  const uiBlurViolations = Array.isArray(uiAudit.blur_violations) ? uiAudit.blur_violations : [];
  const uiLabelOverflows = Array.isArray(uiAudit.fixed_height_label_overflows) ? uiAudit.fixed_height_label_overflows : [];
  const freeportThemeDetected = Boolean(uiAudit.freeport_theme_detected);

  // 6. Schema & Provenance Completeness
  const schemaErrors = [];
  if (schema !== 'seed_scene_snapshot_v1') schemaErrors.push(`unexpected_schema:${schema || 'empty'}`);
  if (!provenance.scene_digest || String(provenance.scene_digest).length !== 64) schemaErrors.push('missing_or_invalid_scene_digest');
  if (!provenance.asset_digest || String(provenance.asset_digest).length !== 64) schemaErrors.push('missing_or_invalid_asset_digest');
  if (!Array.isArray(camera.position) || camera.position.length !== 3) schemaErrors.push('missing_camera_position');
  if (!Array.isArray(camera.forward) || camera.forward.length !== 3) schemaErrors.push('missing_camera_forward');
  if (!Array.isArray(camera.up) || camera.up.length !== 3) schemaErrors.push('missing_camera_up');
  if (!['first_person', 'third_person'].includes(String(camera.mode || ''))) schemaErrors.push(`invalid_camera_mode:${camera.mode}`);
  if (!['day', 'sundown', 'post_rain'].includes(String(lighting.sky_preset || ''))) schemaErrors.push(`invalid_sky_preset:${lighting.sky_preset}`);
  if (!['optical', 'stylized'].includes(String(lighting.water_style || ''))) schemaErrors.push(`invalid_water_style:${lighting.water_style}`);
  if (unsupportedEffects.length === 0) schemaErrors.push('missing_unsupported_effects_manifest');

  // Gate verdicts
  const gates = {
    schema_valid: {
      pass: schemaErrors.length === 0,
      errors: schemaErrors,
    },
    vertical_slice_zero_disallowed_primitives: {
      pass: disallowedInSlice.length === 0,
      count: disallowedInSlice.length,
      slice: sliceBounds,
    },
    viewmodel_zero_disallowed_primitives: {
      pass: disallowedInViewmodel.length === 0,
      count: disallowedInViewmodel.length,
    },
    fp_real_weapon_coverage_8_of_8: {
      pass: fpRealSlotCount === REQUIRED_HOTBAR_SLOTS.length,
      covered: fpRealSlotCount,
      total: REQUIRED_HOTBAR_SLOTS.length,
      fp_hands_real_glb: fpHandsRealGlb,
    },
    lod_single_tier_visible: {
      pass: lodMultiVisCount === 0,
      lod_multi_vis_count: lodMultiVisCount,
    },
    freeport_ui_zero_blur: {
      pass: uiBlurViolations.length === 0,
      count: uiBlurViolations.length,
    },
    freeport_ui_zero_fixed_height_label_overflow: {
      pass: uiLabelOverflows.length === 0,
      count: uiLabelOverflows.length,
    },
    honest_l2_unsupported_effects_manifest: {
      pass: unsupportedEffects.length > 0,
      count: unsupportedEffects.length,
    },
  };

  const failedGates = Object.entries(gates)
    .filter(([, g]) => !g.pass)
    .map(([name]) => name);

  return {
    ok: failedGates.length === 0,
    failed_gates: failedGates,
    schema,
    provenance: {
      capture_level: provenance.capture_level || '',
      engine_version: provenance.engine_version || '',
      world_seed: provenance.world_seed ?? 0,
      world_tick: provenance.world_tick ?? 0,
      quality_tier: provenance.quality_tier || '',
      district_id: provenance.district_id || '',
      scene_digest: provenance.scene_digest || '',
      asset_digest: provenance.asset_digest || '',
    },
    camera: {
      mode: camera.mode || '',
      fov_deg: camera.fov_deg ?? 0,
      position: camera.position || [],
    },
    lighting: {
      sky_preset: lighting.sky_preset || '',
      water_style: lighting.water_style || '',
      fog_density: lighting.fog_density ?? 0,
      rain_intensity: lighting.rain_intensity ?? 0,
      sun_energy: lighting.sun_energy ?? 0,
    },
    gates,
    coverage: {
      catalog_assets_available_on_disk: totalCatalogOnDisk,
      hydrated_glb_single_instances: glbInstances.length,
      hydrated_glb_visible_instances: glbVisibleCount,
      hydrated_glb_in_vertical_slice: glbInSliceCount,
      hydrated_unique_asset_count: uniqueHydratedIds.size,
      multimesh_batch_count: mmBatches.length,
      multimesh_total_instances: mmTotalInstances,
      multimesh_real_glb_instances: mmRealGlbInstances,
      multimesh_procedural_instances: mmProceduralInstances,
      multimesh_in_vertical_slice: mmInSliceInstances,
      total_real_glb_draw_instances: totalRealGlbDraws,
      fallback_instance_count: fallbackInstances.length,
      real_hydration_ratio_pct: realHydrationRatioPct,
      tree_flora_real_glb_count: treeFloraRealCount,
      tree_flora_procedural_count: treeFloraProceduralCount,
      tree_flora_real_ratio_pct: roundPct(treeFloraRealCount, treeFloraRealCount + treeFloraProceduralCount),
      real_vessel_count: realVesselCount,
      procedural_vessel_count: proceduralVesselCount,
      real_vessel_ratio_pct: roundPct(realVesselCount, realVesselCount + proceduralVesselCount),
      fp_real_weapon_slots: fpRealSlotCount,
      fp_total_weapon_slots: REQUIRED_HOTBAR_SLOTS.length,
      fp_real_weapon_ratio_pct: roundPct(fpRealSlotCount, REQUIRED_HOTBAR_SLOTS.length),
      fp_hands_real_glb: fpHandsRealGlb,
      fp_slots: fpSlotSummary,
      dynamic_surface_count: dynSurfaces.length,
      dynamic_surface_shader_roles: shaderRoleCounts,
      lod_multi_vis_count: lodMultiVisCount,
      material_coverage: cov.material_coverage || {},
    },
    primitive_box_audit: {
      vertical_slice: sliceBounds,
      total_primitive_nodes: primEntries.length,
      counts_by_type: countsByType,
      disallowed_in_vertical_slice_count: disallowedInSlice.length,
      disallowed_in_viewmodel_count: disallowedInViewmodel.length,
      disallowed_outside_slice_count: disallowedElsewhere.length,
      allowed_invisible_or_shader_volume_count: allowedPrimitives.length,
      disallowed_in_vertical_slice: disallowedInSlice,
      disallowed_in_viewmodel: disallowedInViewmodel,
      disallowed_outside_slice: disallowedElsewhere,
    },
    freeport_ui_compliance: {
      visible_control_count: Number(uiAudit.visible_control_count || 0),
      freeport_theme_detected: freeportThemeDetected,
      blur_violation_count: uiBlurViolations.length,
      blur_violations: uiBlurViolations,
      fixed_height_label_overflow_count: uiLabelOverflows.length,
      fixed_height_label_overflows: uiLabelOverflows,
      dialogue_open: Boolean(hud.dialogue?.is_open),
      active_panel: String(hud.panels?.active_panel || ''),
    },
    unsupported_effects_count: unsupportedEffects.length,
    unsupported_effects_ids: unsupportedEffects.map((e) => String(e.effect_id || '')),
  };
}

/**
 * Combined end-to-end audit (catalog + optional live snapshot + optional source scan).
 */
export function auditDemoAssetCoverage(options = {}) {
  const repoRoot = options.repoRoot || REPO_ROOT;
  const sliceBounds = options.sliceBounds || DEFAULT_VERTICAL_SLICE;
  const catalogAudit = auditCatalog(repoRoot, options.catalogPath || '');
  const sourceAudit = options.scanSources !== false ? auditGodotSources(repoRoot) : null;

  let snapshotAudit = null;
  if (options.snapshotData) {
    snapshotAudit = auditSnapshot(options.snapshotData, sliceBounds, catalogAudit);
  } else if (options.snapshotPath) {
    const absSnap = path.resolve(options.snapshotPath);
    if (!fs.existsSync(absSnap)) {
      throw new Error(`Snapshot file not found: ${absSnap}`);
    }
    const parsed = JSON.parse(fs.readFileSync(absSnap, 'utf8'));
    snapshotAudit = auditSnapshot(parsed, sliceBounds, catalogAudit);
  }

  const failedGates = [];
  if (snapshotAudit) {
    for (const fg of snapshotAudit.failed_gates) failedGates.push(`snapshot:${fg}`);
  }
  if (sourceAudit) {
    if (sourceAudit.ui_blur_violations.length > 0) failedGates.push('source:ui_blur_violations');
    if (sourceAudit.ui_fixed_height_label_warnings.length > 0) failedGates.push('source:ui_fixed_height_label_warnings');
  }

  return {
    ok: failedGates.length === 0,
    failed_gates: failedGates,
    slice_bounds: sliceBounds,
    catalog_audit: catalogAudit,
    snapshot_audit: snapshotAudit,
    source_audit: sourceAudit,
  };
}

function formatHumanReport(report) {
  const lines = [];
  lines.push('====================================================================');
  lines.push('V03-B+C DEMO ASSET COVERAGE & PRIMITIVE-BOX EXTINCTION AUDIT');
  lines.push('====================================================================');
  lines.push(`Overall Strict Gate : ${report.ok ? 'PASS' : 'FAIL'} (failed_gates=${report.failed_gates.length})`);
  const sb = report.slice_bounds;
  lines.push(`Vertical Slice      : ${sb.name} [x: ${sb.x_min}..${sb.x_max}, z: ${sb.z_min}..${sb.z_max}]`);

  const cat = report.catalog_audit;
  lines.push('');
  lines.push('[1] On-Disk Asset Catalog');
  lines.push(`  catalog_manifest.json : ${cat.catalog_manifest_exists ? `FOUND (${cat.catalog_entry_count} entries, ${cat.catalog_glb_files_verified} verified .glb)` : 'NOT BAKED IN WORKTREE (using m1_samples/spike)'}`);
  lines.push(`  m1_samples / spike    : ${cat.m1_sample_glb_count} m1_samples .glb | ${cat.spike_glb_count} spike .glb`);
  lines.push(`  catalog category scan : flora=${cat.flora_catalog_count} | vessels=${cat.vessel_catalog_count} | weapons/tools=${cat.weapon_catalog_count}`);

  if (report.snapshot_audit) {
    const sa = report.snapshot_audit;
    const c = sa.coverage;
    const p = sa.primitive_box_audit;
    const ui = sa.freeport_ui_compliance;

    lines.push('');
    lines.push('[2] Live Runtime Scene Snapshot');
    lines.push(`  engine / seed / tick  : ${sa.provenance.engine_version} | seed=${sa.provenance.world_seed} | tick=${sa.provenance.world_tick} | tier=${sa.provenance.quality_tier}`);
    lines.push(`  scene_digest          : ${sa.provenance.scene_digest}`);
    lines.push(`  asset_digest          : ${sa.provenance.asset_digest}`);
    lines.push(`  camera / atmosphere   : mode=${sa.camera.mode} fov=${sa.camera.fov_deg} | sky=${sa.lighting.sky_preset} water=${sa.lighting.water_style} fog=${sa.lighting.fog_density} rain=${sa.lighting.rain_intensity}`);

    lines.push('');
    lines.push('[3] Real-Asset Coverage Ratios');
    lines.push(`  hydrated .glb single  : ${c.hydrated_glb_single_instances} instances (${c.hydrated_unique_asset_count} unique IDs, ${c.hydrated_glb_in_vertical_slice} in slice, fallbacks=${c.fallback_instance_count}, ratio=${c.real_hydration_ratio_pct}%)`);
    lines.push(`  MultiMesh batches     : ${c.multimesh_batch_count} batches | ${c.multimesh_total_instances} total (${c.multimesh_real_glb_instances} real .glb, ${c.multimesh_procedural_instances} procedural, ${c.multimesh_in_vertical_slice} in slice)`);
    lines.push(`  tree / flora count    : real_glb=${c.tree_flora_real_glb_count} | procedural=${c.tree_flora_procedural_count} (real=${c.tree_flora_real_ratio_pct}%)`);
    lines.push(`  vessel count          : real_glb=${c.real_vessel_count} | procedural=${c.procedural_vessel_count} (real=${c.real_vessel_ratio_pct}%)`);
    lines.push(`  1P weapons/tools      : ${c.fp_real_weapon_slots} / ${c.fp_total_weapon_slots} slots real .glb (${c.fp_real_weapon_ratio_pct}%) | 1P sculpted hands=${c.fp_hands_real_glb ? 'YES' : 'NO'}`);
    for (const sl of c.fp_slots) {
      lines.push(`    slot [${sl.slot}] ${sl.item_id.padEnd(12)} : ${sl.status}${sl.asset_id ? ` (${sl.asset_id})` : ''}${sl.primitive_mesh_count > 0 ? ` [primitives=${sl.primitive_mesh_count}]` : ''}`);
    }
    lines.push(`  dynamic surfaces      : ${c.dynamic_surface_count} | shader_roles=${JSON.stringify(c.dynamic_surface_shader_roles)}`);
    lines.push(`  LOD multi-vis count   : ${c.lod_multi_vis_count} (${c.lod_multi_vis_count === 0 ? 'PASS' : 'FAIL'})`);
    lines.push(`  L2 unsupported list   : ${sa.unsupported_effects_count} Forward+ effects disclosed [${sa.unsupported_effects_ids.join(', ')}]`);

    lines.push('');
    lines.push('[4] Primitive-Box Extinction Gate (BoxMesh/CylinderMesh/SphereMesh/CapsuleMesh/PrismMesh)');
    lines.push(`  counts by type        : ${JSON.stringify(p.counts_by_type)}`);
    lines.push(`  Hydro-Mill Slice      : ${p.disallowed_in_vertical_slice_count} disallowed (${p.disallowed_in_vertical_slice_count === 0 ? 'PASS' : 'FAIL'})`);
    lines.push(`  FirstPersonViewmodel  : ${p.disallowed_in_viewmodel_count} disallowed (${p.disallowed_in_viewmodel_count === 0 ? 'PASS' : 'FAIL'})`);
    lines.push(`  Outside Slice         : ${p.disallowed_outside_slice_count} disallowed | allowed(hidden/shader_vol)=${p.allowed_invisible_or_shader_volume_count}`);

    const showList = (title, items, limit = 15) => {
      if (items.length === 0) return;
      lines.push(`  -- ${title} (showing ${Math.min(items.length, limit)} / ${items.length}):`);
      for (const e of items.slice(0, limit)) {
        const pos = Array.isArray(e.world_pos) ? e.world_pos.map((n) => Number(n).toFixed(1)).join(',') : '';
        lines.push(`     [${e.mesh_type}] ${e.node_path} @ (${pos}) reason=${e.reason}`);
      }
      if (items.length > limit) {
        lines.push(`     ... and ${items.length - limit} more`);
      }
    };
    showList('Hydro-Mill Vertical Slice Offenders', p.disallowed_in_vertical_slice);
    showList('FirstPersonViewmodelRoot Offenders', p.disallowed_in_viewmodel);

    lines.push('');
    lines.push('[5] Freeport UI Compliance (Live Snapshot)');
    lines.push(`  visible controls      : ${ui.visible_control_count} | freeport_theme_detected=${ui.freeport_theme_detected}`);
    lines.push(`  blur violations       : ${ui.blur_violation_count} (${ui.blur_violation_count === 0 ? 'PASS' : 'FAIL'})`);
    lines.push(`  fixed-h label ovflw   : ${ui.fixed_height_label_overflow_count} (${ui.fixed_height_label_overflow_count === 0 ? 'PASS' : 'FAIL'})`);
    lines.push(`  dialogue / panel      : dialogue_open=${ui.dialogue_open} | active_panel=${ui.active_panel || 'none'}`);
  }

  if (report.source_audit) {
    const src = report.source_audit;
    lines.push('');
    lines.push('[6] Godot Source Scan (Static Anti-Regression)');
    lines.push(`  primitive allocs      : ${src.static_primitive_instantiations_total} across ${Object.keys(src.static_primitive_counts_by_file).length} runtime files`);
    for (const [f, cnt] of Object.entries(src.static_primitive_counts_by_file)) {
      lines.push(`    ${f}: ${cnt}`);
    }
    lines.push(`  UI blur hits          : ${src.ui_blur_violations.length} (${src.ui_blur_violations.length === 0 ? 'PASS' : 'FAIL'})`);
    lines.push(`  UI fixed-h Label hits : ${src.ui_fixed_height_label_warnings.length} (${src.ui_fixed_height_label_warnings.length === 0 ? 'PASS' : 'FAIL'})`);
    lines.push(`  Freeport theme refs   : freeport_script=${src.ui_theme_signals.freeport_theme_script_exists} | refs=${src.ui_theme_signals.freeport_theme_references} | legacy_glass=${src.ui_theme_signals.legacy_glass_style_references}`);
  }

  if (report.failed_gates.length > 0) {
    lines.push('');
    lines.push(`Failed Hard Gates: ${report.failed_gates.join(', ')}`);
  }
  lines.push('====================================================================');
  return lines.join('\n');
}

function parseCliArgs(argv) {
  const opts = {
    snapshotPath: '',
    catalogPath: '',
    outJson: '',
    reportOnly: false,
    jsonOnly: false,
    scanSources: true,
    sliceBounds: DEFAULT_VERTICAL_SLICE,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--snapshot' || a === '-s') opts.snapshotPath = argv[++i] || '';
    else if (a === '--catalog') opts.catalogPath = argv[++i] || '';
    else if (a === '--out-json') opts.outJson = argv[++i] || '';
    else if (a === '--report-only') opts.reportOnly = true;
    else if (a === '--strict') opts.reportOnly = false;
    else if (a === '--json') opts.jsonOnly = true;
    else if (a === '--no-source-scan') opts.scanSources = false;
    else if (a === '--scan-sources') opts.scanSources = true;
    else if (a === '--slice') {
      const parts = (argv[++i] || '').split(',').map(Number);
      if (parts.length === 4 && parts.every(Number.isFinite)) {
        opts.sliceBounds = {
          name: 'custom_vertical_slice',
          x_min: parts[0],
          x_max: parts[1],
          z_min: parts[2],
          z_max: parts[3],
        };
      }
    } else if (a === '--help' || a === '-h') opts.help = true;
  }
  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    console.log([
      'Usage: node scripts/engineering/check-demo-asset-coverage.mjs [options]',
      '  --snapshot <path>     Path to SeedSceneSnapshotExporter JSON snapshot',
      '  --catalog <path>      Override path to catalog_manifest.json',
      '  --report-only         Print full audit and exit 0 regardless of hard gate failures',
      '  --strict              Exit 1 if any hard gate fails (default)',
      '  --json                Output pure JSON report to stdout',
      '  --out-json <path>     Write full JSON report to file',
      '  --no-source-scan      Skip static godot/scripts/ source scan',
      '  --slice x0,x1,z0,z1   Override Hydro-Mill vertical slice bounds',
    ].join('\n'));
    return;
  }

  const report = auditDemoAssetCoverage({
    repoRoot: REPO_ROOT,
    snapshotPath: opts.snapshotPath,
    catalogPath: opts.catalogPath,
    scanSources: opts.scanSources,
    sliceBounds: opts.sliceBounds,
  });

  if (opts.outJson) {
    const absOut = path.resolve(opts.outJson);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, JSON.stringify(report, null, 2));
  }

  if (opts.jsonOnly) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatHumanReport(report));
  }

  if (!opts.reportOnly && !report.ok) {
    process.exitCode = 1;
  }
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isEntrypoint) {
  main();
}
