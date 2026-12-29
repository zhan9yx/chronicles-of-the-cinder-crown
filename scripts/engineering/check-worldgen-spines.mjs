#!/usr/bin/env node
/**
 * scripts/engineering/check-worldgen-spines.mjs
 *
 * Static Governance Gate for the 6 World-Gen Single Spines (Rules S1-S11).
 *
 * Modes:
 *   --report      Print S1-S11 violation counts and ratchet status (exits 0).
 *   --strict      Fail with exit code 1 if ANY rule S1-S11 has > 0 violations.
 *   --json        Emit machine-readable JSON report.
 *   --self-test   Run negative fixture self-tests proving EVERY rule S1-S11
 *                 catches its planted violation (exits 1 if any rule fails to catch).
 *   --help        Show CLI usage.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import {
  checkOrWriteArtifacts,
  TUNING_SOURCE_REL,
  SHADER_INC_REL,
  WATER_WAVES_H_REL,
  WORLDGEN_TUNING_H_REL,
} from './generate-water-waves-header.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const OWNERSHIP_REL = 'docs/architecture_research/worldgen_spine_ownership.json';

function toPosix(p) {
  return String(p || '').replace(/\\/g, '/');
}

function listFilesRecursive(absDir, exts, out = []) {
  if (!fs.existsSync(absDir)) return out;
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    const full = path.join(absDir, entry.name);
    if (entry.isDirectory()) {
      listFilesRecursive(full, exts, out);
    } else if (entry.isFile() && exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function stripComments(source, lang = 'gd') {
  const lines = String(source || '').split(/\r?\n/);
  const out = [];
  let inBlock = false;
  for (const line of lines) {
    if (lang === 'gd') {
      let inSingle = false;
      let inDouble = false;
      let cut = line.length;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        const prev = i > 0 ? line[i - 1] : '';
        if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
        else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
        else if (ch === '#' && !inSingle && !inDouble) {
          cut = i;
          break;
        }
      }
      out.push(line.slice(0, cut));
      continue;
    }
    let cur = line;
    if (inBlock) {
      const end = cur.indexOf('*/');
      if (end < 0) {
        out.push('');
        continue;
      }
      cur = cur.slice(end + 2);
      inBlock = false;
    }
    const bs = cur.indexOf('/*');
    if (bs >= 0) {
      const be = cur.indexOf('*/', bs + 2);
      if (be >= 0) cur = cur.slice(0, bs) + cur.slice(be + 2);
      else {
        cur = cur.slice(0, bs);
        inBlock = true;
      }
    }
    const sl = cur.indexOf('//');
    if (sl >= 0) {
      const before = cur.slice(0, sl);
      const quotes = (before.match(/["']/g) || []).length;
      if (quotes % 2 === 0) cur = before;
    }
    out.push(cur);
  }
  return out;
}

function loadOwnership(rootDir) {
  const abs = path.join(rootDir, OWNERSHIP_REL);
  if (!fs.existsSync(abs)) {
    return null;
  }
  return JSON.parse(fs.readFileSync(abs, 'utf8'));
}

function readGdLines(rootDir, relPath) {
  const abs = path.join(rootDir, relPath);
  if (!fs.existsSync(abs)) return null;
  return stripComments(fs.readFileSync(abs, 'utf8'), 'gd');
}

// S1: StandardMaterial3D.new() or ORMMaterial3D.new() in any world-gen file
export function checkS1(rootDir, ownership) {
  const hits = [];
  const scope = ownership?.worldgen_material_scope || [];
  const re = /\b(?:StandardMaterial3D|ORMMaterial3D)\.new\s*\(/;
  for (const rel of scope) {
    const lines = readGdLines(rootDir, rel);
    if (!lines) continue;
    lines.forEach((line, idx) => {
      if (re.test(line)) {
        hits.push({ file: rel, line: idx + 1, text: line.trim() });
      }
    });
  }
  return {
    id: 'S1',
    title: 'No StandardMaterial3D/ORMMaterial3D in world-gen files',
    violations: hits.length,
    hits,
  };
}

// S2: Water shader path referenced outside seed_water_domain_renderer.gd
export function checkS2(rootDir, ownership) {
  const hits = [];
  const allowed = new Set(
    ownership?.spines?.water?.shader_path_allowed_files || [
      'godot/scripts/seed_water_domain_renderer.gd',
      'godot/scripts/seed_scene_snapshot_exporter.gd',
    ]
  );
  const re = /\b(?:seed_water_surface|river_surface|seed_waterfall_volume)\.gdshader\b/;
  const gdFiles = listFilesRecursive(path.join(rootDir, 'godot/scripts'), ['.gd']);
  for (const abs of gdFiles) {
    const rel = toPosix(path.relative(rootDir, abs));
    if (allowed.has(rel)) continue;
    const lines = stripComments(fs.readFileSync(abs, 'utf8'), 'gd');
    lines.forEach((line, idx) => {
      if (re.test(line)) {
        hits.push({ file: rel, line: idx + 1, text: line.trim() });
      }
    });
  }
  return {
    id: 'S2',
    title: 'Water shader paths restricted to seed_water_domain_renderer.gd',
    violations: hits.length,
    hits,
  };
}

// S3: Restricted species blacklist copies or forest_palette_zone_at calls outside policy/layout
export function checkS3(rootDir) {
  const hits = [];
  const allowed = new Set([
    'godot/scripts/seed_flora_policy.gd',
    'godot/scripts/seed_ecotone_layout.gd',
  ]);
  const blacklistConstRe = /\bconst\s+(?:NON_CANOPY_FLAT_DISC_OR_SNAG_TREES|BLOSSOM_SHRINE_TREES|AUTUMN_GROVE_TREES)\b/;
  const zoneCallRe = /\bforest_palette_zone_at\s*\(/;
  const restrictedSpeciesRe = /\b(?:eco_can_birch_grove_slender_clump|eco_can_broadleaf_edge_sapling_trio|eco_can_mossy_deadwood_snag_tall|eco_can_volcanic_ash_charred_snag|c10_dsv_ash_charred_snag_trunk|c5_flr_spring_blossom_cherry_tree|c1_flora_spring_blossom_cherry_tree|c10_bir_fruited_wild_cherry_tree|c7_life_early_sweet_cherry_tree|c5_flr_golden_ginkgo_fan_canopy|c10_bir_golden_autumn_sugar_maple|c5_flr_autumn_crimson_maple_tree|c10_bir_crimson_five_lobe_maple|c1_flora_autumn_crimson_maple_tree)\b/;

  const gdFiles = listFilesRecursive(path.join(rootDir, 'godot/scripts'), ['.gd']);
  for (const abs of gdFiles) {
    const rel = toPosix(path.relative(rootDir, abs));
    if (allowed.has(rel)) continue;
    const lines = stripComments(fs.readFileSync(abs, 'utf8'), 'gd');
    const hasFilterPalette = lines.some((l) => /\bfilter_palette\s*\(/.test(l));
    let inCatalogPool = false;
    lines.forEach((line, idx) => {
      if (/\bconst\s+(?:CATALOG_SCATTER_POOLS|PALETTE|BIOME_PALETTES)\b/.test(line)) {
        inCatalogPool = true;
      } else if (inCatalogPool && /^\s*\}\s*$/.test(line)) {
        inCatalogPool = false;
      }
      if (blacklistConstRe.test(line)) {
        hits.push({ file: rel, line: idx + 1, reason: 'duplicate_blacklist', text: line.trim() });
      } else if (zoneCallRe.test(line)) {
        hits.push({ file: rel, line: idx + 1, reason: 'direct_forest_palette_zone_at', text: line.trim() });
      } else if (restrictedSpeciesRe.test(line) && !(inCatalogPool && hasFilterPalette)) {
        hits.push({ file: rel, line: idx + 1, reason: 'restricted_species_literal', text: line.trim() });
      }
    });
  }
  return {
    id: 'S3',
    title: 'Flora species restrictions & zone checks centralized in seed_flora_policy.gd',
    violations: hits.length,
    hits,
  };
}

// S4: _append_box_to_surface reachable from assemble/assemble_catalog_bridge_span OR span length caps
export function checkS4(rootDir) {
  const hits = [];
  const spanRel = 'godot/scripts/seed_modular_span_assembler.gd';
  const spanLines = readGdLines(rootDir, spanRel);
  if (spanLines) {
    // Parse function bodies inside seed_modular_span_assembler.gd
    const fnBodies = new Map();
    let curFn = null;
    for (let i = 0; i < spanLines.length; i += 1) {
      const line = spanLines[i];
      const m = /^(?:static\s+)?func\s+([A-Za-z0-9_]+)\s*\(/.exec(line);
      if (m) {
        curFn = m[1];
        fnBodies.set(curFn, []);
      } else if (curFn) {
        fnBodies.get(curFn).push({ line: i + 1, text: line });
      }
    }
    const callGraph = new Map();
    for (const [fn, body] of fnBodies.entries()) {
      const called = new Set();
      for (const row of body) {
        const re = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
        let cm;
        while ((cm = re.exec(row.text)) !== null) {
          if (fnBodies.has(cm[1])) called.add(cm[1]);
        }
      }
      callGraph.set(fn, called);
    }
    for (const entry of ['assemble', 'assemble_catalog_bridge_span']) {
      if (!fnBodies.has(entry)) continue;
      const visited = new Set([entry]);
      const queue = [entry];
      let reachable = false;
      while (queue.length > 0) {
        const cur = queue.shift();
        if (cur === '_append_box_to_surface') {
          reachable = true;
          break;
        }
        for (const nxt of callGraph.get(cur) || []) {
          if (!visited.has(nxt)) {
            visited.add(nxt);
            queue.push(nxt);
          }
        }
      }
      if (reachable) {
        hits.push({
          file: spanRel,
          line: 1,
          reason: `box_fallback_reachable_from_${entry}`,
          text: `${entry} -> _append_box_to_surface`,
        });
      }
    }
  }

  const capRe = /\b(?:horiz_len|span_len|length_m)\s*<=\s*(?:16|18)(?:\.0)?\b/;
  for (const rel of [spanRel, 'godot/scripts/seed_regional_stream.gd']) {
    const lines = readGdLines(rootDir, rel);
    if (!lines) continue;
    lines.forEach((line, idx) => {
      if (capRe.test(line)) {
        hits.push({ file: rel, line: idx + 1, reason: 'span_length_ceiling', text: line.trim() });
      }
    });
  }

  return {
    id: 'S4',
    title: 'No box fallback reachable from bridge assemble and zero span length ceilings',
    violations: hits.length,
    hits,
  };
}

// S5: SurfaceTool.new() building ground in regional stream or terrain files
export function checkS5(rootDir) {
  const hits = [];
  const targets = [
    'godot/scripts/seed_regional_stream.gd',
    'godot/scripts/seed_terrain_streamer.gd',
    ...listFilesRecursive(path.join(rootDir, 'godot/scripts/terrain_services'), ['.gd']).map((abs) =>
      toPosix(path.relative(rootDir, abs))
    ),
  ];
  const exempt = new Set([
    'godot/scripts/terrain_services/terrain_procedural_fallback.gd',
    'godot/scripts/terrain_services/v5_legacy_terrain_service.gd',
  ]);
  const re = /\bSurfaceTool\.new\s*\(/;
  for (const rel of [...new Set(targets)]) {
    if (exempt.has(rel)) continue;
    const lines = readGdLines(rootDir, rel);
    if (!lines) continue;
    lines.forEach((line, idx) => {
      if (re.test(line)) {
        hits.push({ file: rel, line: idx + 1, text: line.trim() });
      }
    });
  }
  return {
    id: 'S5',
    title: 'No SurfaceTool.new() building ground in regional stream or terrain files',
    violations: hits.length,
    hits,
  };
}

// S6: Environment property written outside seed_lighting_frame.gd (with Carbon Patch 11 exemptions)
export function checkS6(rootDir, ownership) {
  const hits = [];
  const exemptions = ownership?.spines?.lighting?.environment_writer_exemptions || {};
  const allowed = new Set([
    'godot/scripts/seed_lighting_frame.gd',
    ...(exemptions.isolated_ui_subviewport_stages || [
      'godot/scripts/studio_stage_set.gd',
      'godot/scripts/seed_trophy_preview.gd',
    ]),
    ...(exemptions.slave_applicators || [
      'godot/scripts/seed_atmosphere_weather_v2.gd',
      'godot/scripts/seed_aerial_compositor.gd',
    ]),
  ]);
  const envWriteRe = /\b(?:env|environment|_env|world_env\.environment|we\.environment)\.(?:fog_[a-z0-9_]+|volumetric_fog_[a-z0-9_]+|ambient_light_[a-z0-9_]+|tonemap_[a-z0-9_]+|glow_[a-z0-9_]+|ssao_[a-z0-9_]+|ssil_[a-z0-9_]+|sdfgi_[a-z0-9_]+|adjustment_[a-z0-9_]+|background_mode|sky)\s*=(?!=)/;
  const gdFiles = listFilesRecursive(path.join(rootDir, 'godot/scripts'), ['.gd']);
  for (const abs of gdFiles) {
    const rel = toPosix(path.relative(rootDir, abs));
    if (allowed.has(rel)) continue;
    const lines = stripComments(fs.readFileSync(abs, 'utf8'), 'gd');
    lines.forEach((line, idx) => {
      if (envWriteRe.test(line)) {
        hits.push({ file: rel, line: idx + 1, text: line.trim() });
      }
    });
  }
  return {
    id: 'S6',
    title: 'Environment mutations restricted to seed_lighting_frame.gd (exempting UI SubViewports & slave applicators)',
    violations: hits.length,
    hits,
  };
}

// S7: Every spine entry point must have a non-test caller reachable from seed_world_main.gd
export function checkS7(rootDir, ownership) {
  const hits = [];
  const scriptsRoot = path.join(rootDir, 'godot/scripts');
  const allGdAbs = listFilesRecursive(scriptsRoot, ['.gd']);
  const byRel = new Map();
  const classToRel = new Map();

  for (const abs of allGdAbs) {
    const rel = toPosix(path.relative(rootDir, abs));
    const lines = stripComments(fs.readFileSync(abs, 'utf8'), 'gd');
    const code = lines.join('\n');
    byRel.set(rel, code);
    const cm = /^class_name\s+([A-Za-z_][A-Za-z0-9_]*)/m.exec(code);
    if (cm) classToRel.set(cm[1], rel);
  }

  const rootScript = 'godot/scripts/seed_world_main.gd';
  const reachable = new Set();
  if (byRel.has(rootScript)) {
    const queue = [rootScript];
    reachable.add(rootScript);
    const resRe = /res:\/\/(scripts\/[A-Za-z0-9_./-]+\.gd)/g;
    while (queue.length > 0) {
      const cur = queue.shift();
      const code = byRel.get(cur) || '';
      resRe.lastIndex = 0;
      let m;
      while ((m = resRe.exec(code)) !== null) {
        const nextRel = `godot/${m[1]}`;
        if (byRel.has(nextRel) && !reachable.has(nextRel)) {
          reachable.add(nextRel);
          queue.push(nextRel);
        }
      }
      for (const [clsName, targetRel] of classToRel.entries()) {
        if (!reachable.has(targetRel) && new RegExp(`\\b${clsName}\\b`).test(code)) {
          reachable.add(targetRel);
          queue.push(targetRel);
        }
      }
    }
  }

  const entryPoints = [];
  for (const spine of Object.values(ownership?.spines || {})) {
    for (const ep of spine.entry_points || []) {
      entryPoints.push(ep);
    }
  }

  for (const ep of entryPoints) {
    const callRe = new RegExp(`\\.${ep.method}\\s*\\(`);
    const classRe = new RegExp(`\\b${ep.class}\\b`);
    const resSub = ep.file.replace(/^godot\//, 'res://');
    let callers = [];
    for (const rel of reachable) {
      if (rel === ep.file) continue;
      const code = byRel.get(rel) || '';
      if (callRe.test(code) && (classRe.test(code) || code.includes(resSub))) {
        callers.push(rel);
      }
    }
    if (callers.length === 0) {
      hits.push({
        file: ep.file,
        line: 1,
        entryPoint: `${ep.class}.${ep.method}`,
        reason: 'no_live_caller_reachable_from_seed_world_main',
      });
    }
  }

  return {
    id: 'S7',
    title: 'Every spine entry point has a live non-test caller reachable from seed_world_main.gd',
    violations: hits.length,
    reachableScriptCount: reachable.size,
    hits,
  };
}

// S8: headless_* or *exporter* script creating its own water, ground, or bridge material
export function checkS8(rootDir) {
  const hits = [];
  const candidateFiles = [
    ...listFilesRecursive(path.join(rootDir, 'godot/tests'), ['.gd']).filter((f) =>
      path.basename(f).startsWith('headless_')
    ),
    ...listFilesRecursive(path.join(rootDir, 'godot/scripts'), ['.gd']).filter((f) =>
      path.basename(f).toLowerCase().includes('exporter')
    ),
    ...listFilesRecursive(path.join(rootDir, 'scripts/visual'), ['.gd']).filter((f) =>
      path.basename(f).toLowerCase().includes('exporter')
    ),
  ];

  const matRe = /\b(?:StandardMaterial3D|ORMMaterial3D)\.new\s*\(/;
  const ctxRe = /(?:water|river|canal|harbor|ocean|terrain|ground|valley|bridge|span|deck|pier|apron)/i;

  for (const abs of [...new Set(candidateFiles)]) {
    const rel = toPosix(path.relative(rootDir, abs));
    const lines = stripComments(fs.readFileSync(abs, 'utf8'), 'gd');
    lines.forEach((line, idx) => {
      if (!matRe.test(line)) return;
      const windowStart = Math.max(0, idx - 12);
      const windowEnd = Math.min(lines.length - 1, idx + 12);
      const snippet = lines.slice(windowStart, windowEnd + 1).join(' ');
      if (ctxRe.test(snippet)) {
        hits.push({ file: rel, line: idx + 1, text: line.trim() });
      }
    });
  }
  return {
    id: 'S8',
    title: 'No ad-hoc water/ground/bridge StandardMaterial3D in headless tests or exporters',
    violations: hits.length,
    hits,
  };
}

// S9: Generated water_waves.gen.h, seed_water_waves.gdshaderinc & worldgen_tuning.gen.h match source JSON
export function checkS9(rootDir) {
  const hits = [];
  const srcAbs = path.join(rootDir, TUNING_SOURCE_REL);
  if (!fs.existsSync(srcAbs)) {
    hits.push({ file: TUNING_SOURCE_REL, line: 1, reason: 'missing_tuning_source' });
  } else {
    const res = checkOrWriteArtifacts({ rootDir, checkOnly: true });
    for (const d of res.drifts) {
      hits.push({ file: d.file, line: 1, reason: d.reason });
    }
  }
  return {
    id: 'S9',
    title: 'Generated wave & tuning headers match data/worldgen/worldgen_tuning.v1.json',
    violations: hits.length,
    hits,
  };
}

// S10: Every terrain/water/scatter/flora/bridge/span/terrace script under godot/scripts/ has an ownership entry
export function checkS10(rootDir, ownership) {
  const hits = [];
  const registered = new Set();
  if (ownership?.config_loader) registered.add(ownership.config_loader);
  for (const spine of Object.values(ownership?.spines || {})) {
    for (const f of [
      ...(spine.owners || []),
      ...(spine.supporting_files || []),
      ...(spine.retired_in_wp_b || []),
    ]) {
      registered.add(f);
    }
  }
  for (const f of ownership?.worldgen_material_scope || []) {
    registered.add(f);
  }

  const domainFileRe = /(?:^|_)(?:terrain|water|shore|river|scatter|flora|ecotone|vegetation|bridge|span|terrace|ground_material)(?:_|\.)/i;
  const gdFiles = listFilesRecursive(path.join(rootDir, 'godot/scripts'), ['.gd']);
  for (const abs of gdFiles) {
    const rel = toPosix(path.relative(rootDir, abs));
    const base = path.basename(rel);
    if (!domainFileRe.test(base)) continue;
    if (!registered.has(rel)) {
      hits.push({ file: rel, line: 1, reason: 'unregistered_worldgen_script' });
    }
  }
  return {
    id: 'S10',
    title: 'All terrain/water/scatter/flora/bridge/terrace scripts registered in ownership manifest',
    violations: hits.length,
    hits,
  };
}

// S11: Anti-Hardcode Tuning Mandate — ban inline magic ceilings/fallbacks
export function checkS11(rootDir) {
  const hits = [];
  const bannedPatterns = [
    { id: 'magic_roughness_008', re: /\broughness\s*=\s*0\.08(?:f)?\b/ },
    { id: 'magic_horiz_len_18', re: /\bhoriz_len\s*<=\s*18(?:\.0)?\b/ },
    { id: 'magic_span_len_16', re: /\bspan_len\s*<=\s*16(?:\.0)?\b/ },
    { id: 'magic_regions_cap_128', re: /\bregions\.size\(\)\s*<\s*128\b/ },
    { id: 'magic_raw_depth_55', re: /\braw_depth_m\b[^\n]*\b5\.5(?:f)?\b/ },
  ];

  const gdFiles = listFilesRecursive(path.join(rootDir, 'godot/scripts'), ['.gd']);
  for (const abs of gdFiles) {
    const rel = toPosix(path.relative(rootDir, abs));
    const lines = stripComments(fs.readFileSync(abs, 'utf8'), 'gd');
    lines.forEach((line, idx) => {
      for (const pat of bannedPatterns) {
        if (pat.re.test(line)) {
          hits.push({ file: rel, line: idx + 1, reason: pat.id, text: line.trim() });
        }
      }
    });
  }

  const cppRel = 'scripts/engineering/lib/round4-cpu.cpp';
  const cppAbs = path.join(rootDir, cppRel);
  if (fs.existsSync(cppAbs)) {
    const lines = stripComments(fs.readFileSync(cppAbs, 'utf8'), 'cpp');
    lines.forEach((line, idx) => {
      for (const pat of bannedPatterns) {
        if (pat.re.test(line)) {
          hits.push({ file: cppRel, line: idx + 1, reason: pat.id, text: line.trim() });
        }
      }
    });
  }

  return {
    id: 'S11',
    title: 'Zero banned inline magic ceilings/fallbacks (roughness=0.08, <=18, <=16, <128, 5.5m)',
    violations: hits.length,
    hits,
  };
}

export function runAllSpineChecks(rootDir = REPO_ROOT) {
  const ownership = loadOwnership(rootDir);
  const rules = [
    checkS1(rootDir, ownership),
    checkS2(rootDir, ownership),
    checkS3(rootDir),
    checkS4(rootDir),
    checkS5(rootDir),
    checkS6(rootDir, ownership),
    checkS7(rootDir, ownership),
    checkS8(rootDir),
    checkS9(rootDir),
    checkS10(rootDir, ownership),
    checkS11(rootDir),
  ];
  const totalViolations = rules.reduce((acc, r) => acc + r.violations, 0);
  const countsByRule = Object.fromEntries(rules.map((r) => [r.id, r.violations]));
  return {
    ok: totalViolations === 0,
    totalViolations,
    countsByRule,
    rules,
  };
}

function writeTmpFile(baseDir, relPath, content) {
  const abs = path.join(baseDir, relPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, 'utf8');
}

function createCleanFixtureRoot() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'worldgen-spines-selftest-'));
  const realTuning = fs.readFileSync(path.join(REPO_ROOT, TUNING_SOURCE_REL), 'utf8');
  const realOwnership = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, OWNERSHIP_REL), 'utf8'));

  writeTmpFile(dir, TUNING_SOURCE_REL, realTuning);
  writeTmpFile(dir, OWNERSHIP_REL, JSON.stringify(realOwnership, null, 2));
  checkOrWriteArtifacts({ rootDir: dir, checkOnly: false });

  writeTmpFile(dir, 'godot/scripts/seed_ground_material.gd', 'class_name SeedGroundMaterial\nstatic func shared(): return null\n');
  writeTmpFile(dir, 'godot/scripts/terrain_services/terrain_mesh_uploader.gd', 'class_name TerrainMeshUploader\nstatic func build_ground_arrays(r): return []\n');
  writeTmpFile(dir, 'godot/scripts/seed_water_domain_renderer.gd', 'class_name SeedWaterDomainRenderer\nconst W = "res://shaders/seed_water_surface.gdshader"\nstatic func mount_body(p, b): return null\n');
  writeTmpFile(dir, 'godot/scripts/seed_flora_policy.gd', 'class_name SeedFloraPolicy\nstatic func admit(s, b, z, l): return true\n');
  writeTmpFile(dir, 'godot/scripts/seed_ecotone_layout.gd', 'static func forest_palette_zone_at(p, b, e): return "temperate"\n');
  writeTmpFile(dir, 'godot/scripts/seed_modular_span_assembler.gd', 'class_name SeedModularSpanAssembler\nstatic func assemble(r): return null\nstatic func _append_box_to_surface(): pass\n');
  writeTmpFile(dir, 'godot/scripts/seed_terrace_plan.gd', 'class_name SeedTerracePlan\nstatic func infill(a,b,c,d,e): return []\n');
  writeTmpFile(dir, 'godot/scripts/v5_capital_masterplan_hydrator.gd', 'class_name V5CapitalMasterplanHydrator\nstatic func mount_once(p, k): return null\n');
  writeTmpFile(dir, 'godot/scripts/seed_lighting_frame.gd', 'class_name SeedLightingFrame\nfunc request_profile(o, m): pass\n');
  writeTmpFile(dir, 'godot/scripts/seed_status_vfx_presenter.gd', 'class_name SeedStatusVfxPresenter\nfunc present_entity_state(a,b,c,d,e,f,g,h,i,j,k,l): return {}\n');
  writeTmpFile(dir, 'godot/scripts/seed_vessel_fill_spine.gd', 'class_name SeedVesselFillSpine\nfunc mount_vessel(s, p): return {}\n');
  writeTmpFile(dir, 'godot/scripts/npc_population/npc_population_registry.gd', 'extends RefCounted\nfunc generate(s, c, o): return true\n');
  writeTmpFile(dir, 'godot/scripts/npc_appearance_presenter.gd', 'class_name NpcAppearancePresenter\nfunc resolve_npc_identity(r): return {}\n');
  writeTmpFile(dir, 'godot/scripts/seed_npc_ecology_runtime.gd', 'class_name SeedNpcEcologyRuntime\nfunc step_visuals(d, s, p): pass\n');
  writeTmpFile(dir, 'godot/scripts/studio_stage_set.gd', 'func f(env):\n\tenv.fog_enabled = false\n');
  writeTmpFile(dir, 'godot/scripts/seed_atmosphere_weather_v2.gd', 'func f(env):\n\tenv.fog_density = 0.01\n');
  writeTmpFile(
    dir,
    'godot/scripts/seed_world_main.gd',
    [
      'const GM = preload("res://scripts/seed_ground_material.gd")',
      'const TMU = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")',
      'const WDR = preload("res://scripts/seed_water_domain_renderer.gd")',
      'const FP = preload("res://scripts/seed_flora_policy.gd")',
      'const MSA = preload("res://scripts/seed_modular_span_assembler.gd")',
      'const TP = preload("res://scripts/seed_terrace_plan.gd")',
      'const HYD = preload("res://scripts/v5_capital_masterplan_hydrator.gd")',
      'const LF = preload("res://scripts/seed_lighting_frame.gd")',
      'const SVP = preload("res://scripts/seed_status_vfx_presenter.gd")',
      'const VFS = preload("res://scripts/seed_vessel_fill_spine.gd")',
      'const NPR = preload("res://scripts/npc_population/npc_population_registry.gd")',
      'const NAP = preload("res://scripts/npc_appearance_presenter.gd")',
      'const NER = preload("res://scripts/seed_npc_ecology_runtime.gd")',
      'func boot():',
      '\tGM.shared()',
      '\tTMU.build_ground_arrays({})',
      '\tWDR.mount_body(null, {})',
      '\tFP.admit(&"a", &"b", &"c", &"d")',
      '\tMSA.assemble({})',
      '\tTP.infill([], [], PackedStringArray(), 1, 1)',
      '\tHYD.mount_once(null, &"k")',
      '\tvar lf = LF.new()',
      '\tlf.request_profile(&"x", {})',
      '\tvar svp = SVP.new()',
      '\tsvp.present_entity_state("p", Vector3.ZERO, null, [], "organic_flesh", "living_actor", 20.0, 20.0, 0.0, 1.0, null, 0.1)',
      '\tvar vfs = VFS.new()',
      '\tvfs.mount_vessel(null, {})',
      '\tvar npr = NPR.new()',
      '\tnpr.generate(1, 10, {})',
      '\tvar nap = NAP.new()',
      '\tnap.resolve_npc_identity({})',
      '\tvar ner = NER.new()',
      '\tner.step_visuals(0.1, {}, Vector3.ZERO)',
    ].join('\n')
  );
  writeTmpFile(dir, 'godot/tests/headless_clean_fixture.gd', 'func test():\n\tvar x = 1\n');
  writeTmpFile(dir, 'scripts/engineering/lib/round4-cpu.cpp', 'int main() { return 0; }\n');
  return dir;
}

export function runSelfTest() {
  const results = [];
  let allPassed = true;

  // 0. Clean fixture must pass with 0 violations on ALL 11 rules
  const cleanDir = createCleanFixtureRoot();
  try {
    const cleanReport = runAllSpineChecks(cleanDir);
    const ok = cleanReport.totalViolations === 0;
    results.push({ test: 'CLEAN_BASELINE', ok, violations: cleanReport.totalViolations, counts: cleanReport.countsByRule });
    if (!ok) allPassed = false;
  } finally {
    fs.rmSync(cleanDir, { recursive: true, force: true });
  }

  const plantedCases = [
    {
      rule: 'S1',
      plant(dir) {
        writeTmpFile(dir, 'godot/scripts/seed_regional_stream.gd', 'func f():\n\tvar m = StandardMaterial3D.new()\n');
      },
    },
    {
      rule: 'S2',
      plant(dir) {
        writeTmpFile(dir, 'godot/scripts/horizon.gd', 'const SH = "res://shaders/seed_water_surface.gdshader"\n');
      },
    },
    {
      rule: 'S3',
      plant(dir) {
        writeTmpFile(dir, 'godot/scripts/seed_city_dresser.gd', 'const BLOSSOM_SHRINE_TREES = {"c5_flr_spring_blossom_cherry_tree": true}\n');
      },
    },
    {
      rule: 'S4',
      plant(dir) {
        writeTmpFile(
          dir,
          'godot/scripts/seed_modular_span_assembler.gd',
          'class_name SeedModularSpanAssembler\nstatic func assemble(r):\n\t_emit_bridge_architecture()\nstatic func _emit_bridge_architecture():\n\t_append_box_to_surface()\nstatic func _append_box_to_surface(): pass\n'
        );
      },
    },
    {
      rule: 'S5',
      plant(dir) {
        writeTmpFile(dir, 'godot/scripts/seed_regional_stream.gd', 'func pad():\n\tvar st = SurfaceTool.new()\n');
      },
    },
    {
      rule: 'S6',
      plant(dir) {
        writeTmpFile(dir, 'godot/scripts/v5_capital_masterplan_hydrator.gd', 'func fog(env):\n\tenv.fog_density = 0.05\n');
      },
    },
    {
      rule: 'S7',
      plant(dir) {
        writeTmpFile(dir, 'godot/scripts/seed_world_main.gd', 'func boot():\n\tpass\n');
      },
    },
    {
      rule: 'S8',
      plant(dir) {
        writeTmpFile(dir, 'godot/tests/headless_bad_water.gd', 'func build_river_water():\n\tvar water_mat = StandardMaterial3D.new()\n');
      },
    },
    {
      rule: 'S9',
      plant(dir) {
        writeTmpFile(dir, WATER_WAVES_H_REL, '// drifted header\n');
      },
    },
    {
      rule: 'S10',
      plant(dir) {
        writeTmpFile(dir, 'godot/scripts/rogue_terrain_patcher.gd', 'extends RefCounted\n');
      },
    },
    {
      rule: 'S11',
      plant(dir) {
        writeTmpFile(dir, 'godot/scripts/v5_capital_masterplan_hydrator.gd', 'func m(mat):\n\tmat.roughness = 0.08\n');
        writeTmpFile(dir, 'scripts/engineering/lib/round4-cpu.cpp', 'void f() { float raw_depth_m = 5.5f; if (regions.size() < 128) {} }\n');
      },
    },
  ];

  for (const tc of plantedCases) {
    const dir = createCleanFixtureRoot();
    try {
      tc.plant(dir);
      const report = runAllSpineChecks(dir);
      const count = report.countsByRule[tc.rule] || 0;
      const caught = count > 0;
      results.push({ test: `NEGATIVE_${tc.rule}`, ok: caught, caughtViolations: count });
      if (!caught) allPassed = false;
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }

  return { ok: allPassed, results };
}

function formatTextReport(report) {
  const lines = [
    `Worldgen Spines Governance (S1-S11): total_violations=${report.totalViolations}`,
  ];
  for (const r of report.rules) {
    const tag = r.violations === 0 ? 'PASS' : 'WARN';
    lines.push(`[${tag}] ${r.id} (${r.violations}): ${r.title}`);
  }
  return lines.join('\n');
}

function main() {
  const { values } = parseArgs({
    options: {
      report: { type: 'boolean' },
      strict: { type: 'boolean' },
      json: { type: 'boolean' },
      'self-test': { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });

  if (values.help) {
    console.log(
      'Usage: node scripts/engineering/check-worldgen-spines.mjs [--report] [--strict] [--json] [--self-test] [--help]'
    );
    return;
  }

  if (values['self-test']) {
    const st = runSelfTest();
    if (values.json) {
      console.log(JSON.stringify(st, null, 2));
    } else {
      for (const r of st.results) {
        const tag = r.ok ? 'PASS' : 'FAIL';
        const extra = r.caughtViolations !== undefined ? `caught=${r.caughtViolations}` : `violations=${r.violations}`;
        console.log(`[${tag}] ${r.test} (${extra})`);
      }
      console.log(`Self-test overall: ${st.ok ? 'PASS' : 'FAIL'} (${st.results.length} cases)`);
    }
    if (!st.ok) process.exitCode = 1;
    return;
  }

  const report = runAllSpineChecks(REPO_ROOT);
  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatTextReport(report));
  }
  if (values.strict && !report.ok) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
