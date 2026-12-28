import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import {
  SEASONAL_WEATHER_HAZARDS_SOLVERS,
  checkSeasonalWeatherHazardsBridgeCoherence,
  runWorldIntegrationCoherence,
} from '../scripts/engineering/check-world-integration-coherence.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function writeFile(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

function stripGdComments(source) {
  return source
    .split('\n')
    .map((line) => {
      let inStr = false;
      let quote = '';
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (inStr) {
          if (ch === '\\') {
            i += 1;
            continue;
          }
          if (ch === quote) inStr = false;
          continue;
        }
        if (ch === '"' || ch === "'") {
          inStr = true;
          quote = ch;
          continue;
        }
        if (ch === '#') return line.slice(0, i);
      }
      return line;
    })
    .join('\n');
}

function checkBalancedDelimiters(source, relPath) {
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  let inTriple = false;
  let inStr = false;
  let quote = '';
  let escaped = false;
  let line = 1;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '\n') {
      line += 1;
      if (inStr && !inTriple) {
        inStr = false;
        quote = '';
      }
      escaped = false;
      continue;
    }
    if (inTriple) {
      if (source.slice(i, i + 3) === '"""') {
        inTriple = false;
        i += 2;
      }
      continue;
    }
    if (inStr) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) {
        inStr = false;
        quote = '';
      }
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      line += 1;
      continue;
    }
    if (source.slice(i, i + 3) === '"""') {
      inTriple = true;
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
      continue;
    }
    if (pairs[ch]) {
      stack.push({ open: ch, expect: pairs[ch], line });
    } else if (ch === ')' || ch === ']' || ch === '}') {
      assert.ok(stack.length > 0, `${relPath}:${line} unexpected closing '${ch}'`);
      const top = stack.pop();
      assert.equal(
        ch,
        top.expect,
        `${relPath}:${line} mismatched '${ch}', expected '${top.expect}' (opened at line ${top.line})`
      );
    }
  }
  assert.equal(stack.length, 0, `${relPath}: unclosed delimiter(s): ${JSON.stringify(stack.slice(0, 3))}`);
}

function checkNoDuplicateTopLevelFunctions(source, relPath) {
  const seen = new Map();
  const lines = source.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(/^(?:static\s+)?func\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    if (!m) continue;
    const fn = m[1];
    assert.ok(!seen.has(fn), `${relPath}:${i + 1} duplicate top-level func ${fn} (previously line ${seen.get(fn)})`);
    seen.set(fn, i + 1);
  }
}

function extractGdFuncBody(source, funcName) {
  const re = new RegExp(`^(?:static\\s+)?func\\s+${funcName}\\s*\\([\\s\\S]*?(?=\\n(?:static\\s+)?func\\s+|$(?![\\r\\n]))`, 'm');
  const m = re.exec(source);
  assert.ok(m, `Missing function ${funcName}`);
  return m[0];
}

const STATIC_GDEXT_TYPE_RE = /(?::\s*|->\s*|as\s+)Seed[A-Z]\w*Node\b/;
const PANIC_OR_UNSAFE_RE = /\.unwrap\(\)|\.expect\(|\bunsafe\b|\bpanic!\(/;

const CANONICAL_SUB_BIOMES = [
  'birch_sunlit_grove',
  'ancient_dense_pinewood',
  'mistfen_willow_mire',
  'highland_windswept_larch',
  'alpine_frost_ridge',
  'cinder_charred_thicket',
  'coastal_saltmarsh_harbor',
  'steppe_windgrass_plateau',
  'amber_canyon_badlands',
  'dawncrest_alluvial_farmland',
  'underdark_mycelium_cavern',
  'deepwell_salt_karst_darkriver',
];

const CANONICAL_HAZARDS = [
  'hypothermia_cold',
  'desert_heatstroke',
  'ash_choke',
  'gale_visibility',
  'mire_miasma',
];

test('1. npc_agent_node.rs exposes all 3 seasonal_weather_and_hazards JSON bridge #[func] methods with zero panic/unsafe', () => {
  const npcAgentRs = readText('rust/seed_gdext/src/npc_agent_node.rs');
  const libRs = readText('rust/seed_core/src/lib.rs');

  assert.match(libRs, /\bpub\s+mod\s+seasonal_weather_and_hazards\s*;/, 'seed_core/src/lib.rs must export seasonal_weather_and_hazards');
  assert.ok(
    npcAgentRs.includes('use seed_core::seasonal_weather_and_hazards;'),
    'npc_agent_node.rs must import seed_core::seasonal_weather_and_hazards'
  );

  const requiredTokens = [
    'pub fn forecast_regional_weather_front_json(&self, request_json: GString) -> GString',
    'pub fn evaluate_environmental_hazard_and_shelter_json(&self, request_json: GString) -> GString',
    'pub fn compute_seasonal_harvest_yields_json(&self, request_json: GString) -> GString',
    'seasonal_weather_and_hazards::forecast_regional_weather_front_json(&raw)',
    'seasonal_weather_and_hazards::evaluate_environmental_hazard_and_shelter_json(&raw)',
    'seasonal_weather_and_hazards::compute_seasonal_harvest_yields_json(&raw)',
    'invalid_weather_front_input',
    'invalid_hazard_exposure_input',
    'invalid_seasonal_harvest_input',
    'wrap_ok_value(serde_json::from_str::<Value>(&json))',
    'error_json(',
  ];
  for (const tok of requiredTokens) {
    assert.ok(npcAgentRs.includes(tok), `npc_agent_node.rs missing ${tok}`);
  }

  assert.equal(PANIC_OR_UNSAFE_RE.test(npcAgentRs), false, 'npc_agent_node.rs must have zero unwrap/expect/unsafe/panic!');
  const hygiene = findHygieneIssues(npcAgentRs);
  assert.equal(hygiene.spacedMiddotCount, 0, 'npc_agent_node.rs must not contain spaced middots');
  assert.equal(hygiene.emojiCount, 0, 'npc_agent_node.rs must not contain Unicode emoji');
});

test('2. world_society_service.gd wires all 3 seasonal weather solvers duck-typed with monotonic fallbacks and economy coupling', () => {
  const socGd = readText('godot/scripts/world_services/world_society_service.gd');
  const socCode = stripGdComments(socGd);
  checkBalancedDelimiters(socGd, 'world_society_service.gd');
  checkNoDuplicateTopLevelFunctions(socGd, 'world_society_service.gd');

  const requiredTokens = [
    'func forecast_regional_weather_front(request: Dictionary = {}) -> Dictionary:',
    'func evaluate_environmental_hazard_and_shelter(request: Dictionary = {}) -> Dictionary:',
    'func compute_seasonal_harvest_yields(request: Dictionary = {}) -> Dictionary:',
    'func solve_seasonal_trade_route_prices(request: Dictionary = {}) -> Dictionary:',
    'agent.has_method("forecast_regional_weather_front_json")',
    'agent.call("forecast_regional_weather_front_json"',
    'agent.has_method("evaluate_environmental_hazard_and_shelter_json")',
    'agent.call("evaluate_environmental_hazard_and_shelter_json"',
    'agent.has_method("compute_seasonal_harvest_yields_json")',
    'agent.call("compute_seasonal_harvest_yields_json"',
    'func _fallback_forecast_regional_weather_front(',
    'func _fallback_evaluate_environmental_hazard_and_shelter(',
    'func _fallback_compute_seasonal_harvest_yields(',
    'static func _weather_sub_biome_climates() -> Dictionary:',
    'static func _weather_shelter_relief(shelter: String, hazard: String) -> float:',
    'trade_req["local_stock_ratios"]',
    'recommended_stock_ratios',
    'payload.has("local_stock_ratios")',
    'supply_demand_factor',
  ];
  for (const tok of requiredTokens) {
    assert.ok(socGd.includes(tok), `world_society_service.gd missing ${tok}`);
  }

  // Verify all 12 canonical sub-biomes exist in _weather_sub_biome_climates.
  const climateFn = extractGdFuncBody(socCode, '_weather_sub_biome_climates');
  for (const biomeId of CANONICAL_SUB_BIOMES) {
    assert.ok(climateFn.includes(`"${biomeId}"`), `_weather_sub_biome_climates missing ${biomeId}`);
  }

  // Verify strict monotonic shelter relief: town_inn_hearth > cavern_outpost > roadside_waystation > campfire_tarp > open_wilderness.
  const reliefFn = extractGdFuncBody(socCode, '_weather_shelter_relief');
  for (const hazard of CANONICAL_HAZARDS) {
    const hMatch = new RegExp(`"${hazard}":([\\s\\S]*?)(?=\\n\\t\\t"|$)`).exec(reliefFn);
    assert.ok(hMatch, `Missing relief branch for hazard ${hazard}`);
    const block = hMatch[1];
    const tarp = Number(/"campfire_tarp":\s*return\s*([0-9.]+)/.exec(block)?.[1]);
    const way = Number(/"roadside_waystation":\s*return\s*([0-9.]+)/.exec(block)?.[1]);
    const cav = Number(/"cavern_outpost":\s*return\s*([0-9.]+)/.exec(block)?.[1]);
    const inn = Number(/"town_inn_hearth":\s*return\s*([0-9.]+)/.exec(block)?.[1]);
    assert.ok(tarp > 0 && tarp < way && way < cav && cav < inn && inn <= 0.96,
      `Non-monotonic shelter relief for ${hazard}: tarp=${tarp}, way=${way}, cav=${cav}, inn=${inn}`);
  }

  assert.equal(STATIC_GDEXT_TYPE_RE.test(socCode), false, 'world_society_service.gd must not use static Seed*Node types');
  assert.equal(socCode.includes('ParticleProcessMaterial'), false, 'world_society_service.gd must not reference ParticleProcessMaterial');
  const hygiene = findHygieneIssues(socGd);
  assert.equal(hygiene.spacedMiddotCount, 0, 'world_society_service.gd must not contain spaced middots');
  assert.equal(hygiene.emojiCount, 0, 'world_society_service.gd must not contain Unicode emoji');
});

test('3. REUSE_AND_SSOT_REGISTRY.md indexes 17/17 subsystem guides + ARCHITECTURE.md (18/18 links, 0 broken) and lists all 3 GDExt methods in section 1.4', () => {
  const registryMd = readText('docs/REUSE_AND_SSOT_REGISTRY.md');
  const guideMd = readText('docs/subsystems/seasonal_weather_and_hazards.md');
  const worldLifeRs = readText('rust/seed_core/src/world_life.rs');

  const sectionMatch = /^## Subsystem Architecture Guides\s*([\s\S]*?)^---/m.exec(registryMd);
  assert.ok(sectionMatch, 'Missing ## Subsystem Architecture Guides section in docs/REUSE_AND_SSOT_REGISTRY.md');
  const section = sectionMatch[1];
  const guideLinks = [...section.matchAll(/^- \[[^\]]+\]\(([^)]+)\):/gm)].map((m) => m[1]);
  const subsystemLinks = guideLinks.filter((l) => l.startsWith('subsystems/'));
  const subsystemsDir = path.join(ROOT, 'docs/subsystems');
  const subsystemFiles = fs.readdirSync(subsystemsDir).filter((f) => f.endsWith('.md')).sort();

  assert.ok(
    subsystemFiles.length >= 17,
    `Expected at least 17 docs/subsystems/*.md guides on disk, got ${subsystemFiles.length}`
  );
  assert.equal(
    subsystemLinks.length,
    subsystemFiles.length,
    `Expected ${subsystemFiles.length} indexed subsystem guide links, got ${subsystemLinks.length}`
  );
  assert.equal(
    guideLinks.length,
    subsystemFiles.length + 1,
    `Expected ${subsystemFiles.length + 1} total indexed guide links (18/18), got ${guideLinks.length}`
  );
  assert.ok(
    guideLinks.includes('subsystems/seasonal_weather_and_hazards.md'),
    'docs/REUSE_AND_SSOT_REGISTRY.md must index subsystems/seasonal_weather_and_hazards.md'
  );
  for (const file of subsystemFiles) {
    assert.ok(
      guideLinks.includes(`subsystems/${file}`),
      `Unindexed subsystem guide docs/subsystems/${file} missing from docs/REUSE_AND_SSOT_REGISTRY.md`
    );
  }
  assert.ok(
    guideLinks.includes('../rust/seed_core/ARCHITECTURE.md'),
    'docs/REUSE_AND_SSOT_REGISTRY.md must retain ../rust/seed_core/ARCHITECTURE.md'
  );

  const sec14Match = /^### 1\.4 Monster Visuals & Ecology AI\s*([\s\S]*?)^### 1\.5/m.exec(registryMd);
  assert.ok(sec14Match, 'Missing section ### 1.4 Monster Visuals & Ecology AI');
  for (const bridgeFn of SEASONAL_WEATHER_HAZARDS_SOLVERS.map((fn) => `${fn}_json`)) {
    assert.ok(
      sec14Match[1].includes(bridgeFn),
      `docs/REUSE_AND_SSOT_REGISTRY.md section 1.4 must list ${bridgeFn}`
    );
  }

  const docsDir = path.join(ROOT, 'docs');
  for (const match of registryMd.matchAll(/\[[^\]]+\]\(([^)#]+)(?:#[^)]+)?\)/g)) {
    const target = match[1].trim();
    if (/^https?:\/\//.test(target)) continue;
    const resolved = path.resolve(docsDir, target);
    assert.ok(fs.existsSync(resolved), `broken link in REUSE_AND_SSOT_REGISTRY.md: ${target}`);
  }

  for (const [rel, src] of [
    ['docs/REUSE_AND_SSOT_REGISTRY.md', registryMd],
    ['docs/subsystems/seasonal_weather_and_hazards.md', guideMd],
  ]) {
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} must not contain spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} must not contain Unicode emoji`);
  }

  for (const forbidden of SEASONAL_WEATHER_HAZARDS_SOLVERS) {
    assert.equal(worldLifeRs.includes(forbidden), false, `world_life.rs must not contain ${forbidden}`);
  }
});

test('4. Check 14 passes on live repo and CLI --strict exits 0', () => {
  const report = runWorldIntegrationCoherence({ rootDir: ROOT });
  assert.equal(report.ok, true, `Blocking failures: ${JSON.stringify(report.summary.blockingFailures)}`);
  assert.ok(report.summary.total >= 14, `Expected >= 14 checks, got ${report.summary.total}`);
  assert.equal(report.summary.pass, report.summary.total);
  assert.equal(report.summary.warn, 0);
  assert.equal(report.summary.fail, 0);

  const check14 = report.checks.find((c) => c.id === 'seasonal_weather_hazards_bridge_coherence');
  assert.ok(check14, 'Missing Check 14 seasonal_weather_hazards_bridge_coherence');
  assert.equal(check14.status, 'pass');
  assert.equal(check14.blocking, true);
  assert.equal(check14.details.expectedSolvers, SEASONAL_WEATHER_HAZARDS_SOLVERS.length);
  assert.equal(check14.details.libExportsModule, true);
  assert.deepEqual(check14.details.missingRustSolvers, []);
  assert.deepEqual(check14.details.missingRustJsonEntrypoints, []);
  assert.deepEqual(check14.details.rustPanicHits, []);
  assert.deepEqual(check14.details.missingGdextExports, []);
  assert.deepEqual(check14.details.missingSocietyWrappers, []);
  assert.deepEqual(check14.details.missingSocietyDuckChecks, []);
  assert.deepEqual(check14.details.missingSocietyFallbacks, []);
  assert.deepEqual(check14.details.staticNodeAnnotations, []);
  assert.equal(check14.details.registryIndexesGuide, true);

  const cliRun = spawnSync(
    process.execPath,
    ['scripts/engineering/check-world-integration-coherence.mjs', '--strict'],
    { cwd: ROOT, encoding: 'utf8' }
  );
  assert.equal(cliRun.status, 0, cliRun.stderr || cliRun.stdout);
  assert.ok(cliRun.stdout.includes(`${report.summary.total}/${report.summary.total} pass`), cliRun.stdout);
});

test('5. Check 14 negative fixture catches missing lib.rs export, Rust panics, missing JSON entrypoints, missing GDExt exports, missing fallbacks, static Seed*Node, and unindexed docs', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w17a1-weather-neg-'));
  try {
    writeFile(tmp, 'rust/seed_core/src/lib.rs', '// pub mod seasonal_weather_and_hazards;\n');
    writeFile(
      tmp,
      'rust/seed_core/src/seasonal_weather_and_hazards.rs',
      [
        'pub fn forecast_regional_weather_front() { let _ = Some(1).unwrap(); }',
        'pub fn evaluate_environmental_hazard_and_shelter() { let _ = Some(1).expect("boom"); }',
        'pub fn compute_seasonal_harvest_yields() { panic!("boom"); }',
        'pub fn forecast_regional_weather_front_json() {}',
        'pub fn evaluate_environmental_hazard_and_shelter_json() {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'rust/seed_gdext/src/npc_agent_node.rs',
      '#[func]\npub fn forecast_regional_weather_front_json(&self) {}\n'
    );
    writeFile(
      tmp,
      'godot/scripts/world_services/world_society_service.gd',
      [
        'var bad: SeedNpcAgentNode = null',
        'func forecast_regional_weather_front():',
        '\tagent.has_method("forecast_regional_weather_front_json")',
      ].join('\n')
    );
    writeFile(tmp, 'docs/REUSE_AND_SSOT_REGISTRY.md', '# Registry\n');
    writeFile(tmp, 'docs/subsystems/seasonal_weather_and_hazards.md', '# Guide\n');

    const res = checkSeasonalWeatherHazardsBridgeCoherence(tmp);
    assert.equal(res.status, 'fail');
    assert.equal(res.details.libExportsModule, false);
    assert.equal(res.details.rustPanicHits.length, 3);
    assert.deepEqual(res.details.missingRustSolvers, []);
    assert.deepEqual(res.details.missingRustJsonEntrypoints, [
      'compute_seasonal_harvest_yields_json',
    ]);
    assert.deepEqual(res.details.missingGdextExports, [
      'evaluate_environmental_hazard_and_shelter_json',
      'compute_seasonal_harvest_yields_json',
    ]);
    assert.deepEqual(res.details.missingSocietyWrappers, [
      'evaluate_environmental_hazard_and_shelter',
      'compute_seasonal_harvest_yields',
    ]);
    assert.deepEqual(res.details.missingSocietyDuckChecks, [
      'evaluate_environmental_hazard_and_shelter_json',
      'compute_seasonal_harvest_yields_json',
    ]);
    assert.deepEqual(res.details.missingSocietyFallbacks, [
      '_fallback_forecast_regional_weather_front',
      '_fallback_evaluate_environmental_hazard_and_shelter',
      '_fallback_compute_seasonal_harvest_yields',
    ]);
    assert.equal(res.details.staticNodeAnnotations.length, 1);
    assert.equal(res.details.registryIndexesGuide, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('6. Check 14 positive fixture passes when all Rust/GDExt/GDScript/docs contracts are clean', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w17a1-weather-pos-'));
  try {
    writeFile(tmp, 'rust/seed_core/src/lib.rs', 'pub mod seasonal_weather_and_hazards;\n');
    writeFile(
      tmp,
      'rust/seed_core/src/seasonal_weather_and_hazards.rs',
      [
        '//! Zero unsafe, zero .unwrap(), zero .expect(), zero panic!().',
        'pub fn forecast_regional_weather_front() {}',
        'pub fn evaluate_environmental_hazard_and_shelter() {}',
        'pub fn compute_seasonal_harvest_yields() {}',
        'pub fn forecast_regional_weather_front_json() {}',
        'pub fn evaluate_environmental_hazard_and_shelter_json() {}',
        'pub fn compute_seasonal_harvest_yields_json() {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'rust/seed_gdext/src/npc_agent_node.rs',
      [
        '#[func]',
        'pub fn forecast_regional_weather_front_json(&self) {}',
        '#[func]',
        'pub fn evaluate_environmental_hazard_and_shelter_json(&self) {}',
        '#[func]',
        'pub fn compute_seasonal_harvest_yields_json(&self) {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'godot/scripts/world_services/world_society_service.gd',
      [
        'var _agent: Node = null',
        'func forecast_regional_weather_front():',
        '\tif _agent != null and _agent.has_method("forecast_regional_weather_front_json"):',
        '\t\treturn {}',
        '\treturn _fallback_forecast_regional_weather_front()',
        'func _fallback_forecast_regional_weather_front():',
        '\treturn {}',
        'func evaluate_environmental_hazard_and_shelter():',
        '\tif _agent != null and _agent.has_method("evaluate_environmental_hazard_and_shelter_json"):',
        '\t\treturn {}',
        '\treturn _fallback_evaluate_environmental_hazard_and_shelter()',
        'func _fallback_evaluate_environmental_hazard_and_shelter():',
        '\treturn {}',
        'func compute_seasonal_harvest_yields():',
        '\tif _agent != null and _agent.has_method("compute_seasonal_harvest_yields_json"):',
        '\t\treturn {}',
        '\treturn _fallback_compute_seasonal_harvest_yields()',
        'func _fallback_compute_seasonal_harvest_yields():',
        '\treturn {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'docs/REUSE_AND_SSOT_REGISTRY.md',
      '- [seasonal_weather_and_hazards.md](subsystems/seasonal_weather_and_hazards.md)\n'
    );
    writeFile(
      tmp,
      'docs/subsystems/seasonal_weather_and_hazards.md',
      '# Seasonal Weather Fronts, Environmental Hazards, and Harvest Yields\n'
    );

    const res = checkSeasonalWeatherHazardsBridgeCoherence(tmp);
    assert.equal(res.status, 'pass', res.message);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('7. Wave 17A-1 modified scripts and tests obey hygiene rules', () => {
  for (const rel of [
    'scripts/engineering/check-world-integration-coherence.mjs',
    'tests/world-integration-coherence.test.js',
    'tests/world-quests-and-delves-bridge.test.js',
    'tests/seasonal-weather-and-hazards-bridge.test.js',
  ]) {
    const src = readText(rel);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
  }
});
