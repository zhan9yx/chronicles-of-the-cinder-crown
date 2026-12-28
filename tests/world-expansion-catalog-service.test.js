/**
 * @file tests/world-expansion-catalog-service.test.js
 * Structural, hygiene, API-surface, biome-rules contract, and documentation
 * integrity verification for WorldExpansionCatalogService.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SERVICE_REL = 'godot/scripts/world_services/world_expansion_catalog_service.gd';
const DOC_REL = 'docs/subsystems/world_streaming_and_poi_architecture.md';
const TEST_REL = 'tests/world-expansion-catalog-service.test.js';
const BIOME_RULES_REL = 'godot/data/full_catalog_biome_rules.json';

const SERVICE_PATH = path.join(REPO_ROOT, SERVICE_REL);
const DOC_PATH = path.join(REPO_ROOT, DOC_REL);
const TEST_PATH = path.join(REPO_ROOT, TEST_REL);
const BIOME_RULES_PATH = path.join(REPO_ROOT, BIOME_RULES_REL);

const SPACED_MIDDOT_RE = new RegExp(' \\u00b7 ', 'g');
const EMOJI_RE = /\p{Extended_Pictographic}/gu;
const STATIC_SEED_NODE_TYPE_RE =
  /(?::\s*Seed[A-Za-z0-9_]*Node\b|->\s*Seed[A-Za-z0-9_]*Node\b|\bas\s+Seed[A-Za-z0-9_]*Node\b)/;
const REPO_PATH_PREFIX_RE = /^(?:godot|rust|src|data|public|scripts|docs|tests)\//;

function stripGdComments(source) {
  const out = [];
  for (const line of source.split(/\r?\n/)) {
    let inString = false;
    let quote = '';
    let cut = line.length;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      const prev = i > 0 ? line[i - 1] : '';
      if (inString) {
        if (ch === quote && prev !== '\\') inString = false;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inString = true;
        quote = ch;
        continue;
      }
      if (ch === '#') {
        cut = i;
        break;
      }
    }
    out.push(line.slice(0, cut));
  }
  return out.join('\n');
}

function checkBalancedGdDelimiters(source) {
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const closers = { ')': '(', ']': '[', '}': '{' };
  const lines = source.split(/\r?\n/);

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx += 1) {
    const line = lines[lineIdx];
    let inString = false;
    let quote = '';
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      const prev = i > 0 ? line[i - 1] : '';
      if (inString) {
        if (ch === quote && prev !== '\\') inString = false;
        continue;
      }
      if (ch === '#') break;
      if (ch === '"' || ch === "'") {
        inString = true;
        quote = ch;
        continue;
      }
      if (pairs[ch]) {
        stack.push({ ch, line: lineIdx + 1, col: i + 1 });
      } else if (closers[ch]) {
        const top = stack.pop();
        if (!top || top.ch !== closers[ch]) {
          return {
            ok: false,
            error: `Mismatched '${ch}' at line ${lineIdx + 1}:${i + 1} (top=${top ? top.ch : 'none'})`,
          };
        }
      }
    }
    if (inString) {
      return {
        ok: false,
        error: `Unclosed string quote '${quote}' at line ${lineIdx + 1}`,
      };
    }
  }
  if (stack.length > 0) {
    const rem = stack[stack.length - 1];
    return {
      ok: false,
      error: `Unclosed '${rem.ch}' at line ${rem.line}:${rem.col}`,
    };
  }
  return { ok: true };
}

function findEmojiViolations(text) {
  const hits = String(text || '').match(EMOJI_RE) || [];
  return hits.filter((ch) => !/[\u00a9\u00ae\u2122]/.test(ch));
}

test('world_expansion_catalog_service.gd has balanced delimiters and clean GDScript class structure', () => {
  assert.equal(fs.existsSync(SERVICE_PATH), true, `Missing ${SERVICE_REL}`);
  const src = fs.readFileSync(SERVICE_PATH, 'utf8');
  const codeOnly = stripGdComments(src);

  assert.match(src, /^class_name\s+WorldExpansionCatalogService\b/m);
  assert.match(src, /^extends\s+RefCounted\b/m);

  const balanced = checkBalancedGdDelimiters(src);
  assert.equal(balanced.ok, true, balanced.error || 'Unbalanced delimiters');

  // Zero duplicate top-level func definitions (including static func).
  const funcCounts = new Map();
  for (const m of codeOnly.matchAll(/^(?:static\s+)?func\s+([A-Za-z0-9_]+)\s*\(/gm)) {
    const name = m[1];
    funcCounts.set(name, (funcCounts.get(name) || 0) + 1);
  }
  const dupes = [...funcCounts.entries()].filter(([, n]) => n > 1);
  assert.deepEqual(dupes, [], `Duplicate top-level GDScript functions found: ${JSON.stringify(dupes)}`);

  // Governance guardrails: no static Seed*Node annotations and no ParticleProcessMaterial.
  assert.equal(
    STATIC_SEED_NODE_TYPE_RE.test(codeOnly),
    false,
    'GDScript service must not contain static Seed*Node type annotations'
  );
  assert.equal(
    codeOnly.includes('ParticleProcessMaterial'),
    false,
    'GDScript service must not reference ParticleProcessMaterial'
  );
  assert.equal(
    codeOnly.includes('randf('),
    false,
    'GDScript service must use deterministic seeded helpers rather than global randf()'
  );
});

test('world_expansion_catalog_service.gd exposes required loaders, hash helpers, and all 5 query methods', () => {
  const src = fs.readFileSync(SERVICE_PATH, 'utf8');
  const codeOnly = stripGdComments(src);

  const requiredMethods = [
    'load_defaults',
    'load_from_dictionaries',
    'is_loaded',
    'has_expansion_catalog',
    'get_sub_biome_ids',
    'get_asset_record',
    'resolve_sub_biome_id',
    'resolve_polity_id',
    'fnv1a_32',
    'mix_seed_u32',
    'lcg_next_u32',
    'seeded_pick_indices',
    'seeded_weighted_pick_keys',
    'resolve_sub_biome_profile',
    'select_biome_structures',
    'select_biome_flora',
    'select_biome_fauna_and_monsters',
    'select_camp_lair_and_props',
  ];

  for (const name of requiredMethods) {
    const re = new RegExp(`^(?:static\\s+)?func\\s+${name}\\s*\\(`, 'm');
    assert.equal(re.test(codeOnly), true, `Missing required method ${name}() in ${SERVICE_REL}`);
  }

  // Loads canonical rules JSON and optionally checks generated expansion catalog safely.
  assert.equal(src.includes('res://data/full_catalog_biome_rules.json'), true);
  assert.equal(src.includes('res://data/wave_expansion_biome_catalog_v1.json'), true);
  assert.equal(src.includes('FileAccess.file_exists('), true);

  // Key multi-dimensional axis contracts.
  assert.equal(src.includes('AREA_TIER_POCKET'), true);
  assert.equal(src.includes('AREA_TIER_EXPANSE'), true);
  assert.equal(src.includes('AREA_TIER_HEARTLAND'), true);
  assert.equal(src.includes('if is_apex and tier < 3:'), true);
  assert.equal(src.includes('if is_nocturnal and not is_night:'), true);
  assert.equal(src.includes('T1_outpost'), true);
  assert.equal(src.includes('T2_camp'), true);
  assert.equal(src.includes('T3_stronghold'), true);
});

test('full_catalog_biome_rules.json supplies all 12 sub_biomes and fields consumed by WorldExpansionCatalogService', () => {
  const rules = JSON.parse(fs.readFileSync(BIOME_RULES_PATH, 'utf8'));
  assert.ok(rules.sub_biomes && typeof rules.sub_biomes === 'object');
  const subBiomeIds = Object.keys(rules.sub_biomes);
  assert.equal(subBiomeIds.length, 12);

  const requiredFields = [
    'macro_biome',
    'belt_ids',
    'elevation_band_m',
    'patch_scale_m',
    'canopy_density_range',
    'tree_species_weights',
    'ground_material_hint',
    'lighting_mood',
    'regional_buildings',
    'lair_archetypes',
    'danger_tier_band',
    'fauna_and_monsters',
  ];

  for (const sbId of subBiomeIds) {
    const sb = rules.sub_biomes[sbId];
    for (const field of requiredFields) {
      assert.equal(field in sb, true, `sub_biomes.${sbId} missing field '${field}'`);
    }
  }
});

test('world_streaming_and_poi_architecture.md stays within line budget and passes link integrity', () => {
  assert.equal(fs.existsSync(DOC_PATH), true, `Missing ${DOC_REL}`);
  const text = fs.readFileSync(DOC_PATH, 'utf8');
  const lines = text.trimEnd().split(/\r?\n/);

  assert.ok(
    lines.length >= 80 && lines.length <= 140,
    `Expected ${DOC_REL} to have 80-140 lines, found ${lines.length}`
  );

  // Must document all collaborating architecture components.
  const requiredMentions = [
    'seed_ecotone_stream.gd',
    'seed_wilderness_composition.gd',
    'world_streaming_service.gd',
    'world_expansion_catalog_service.gd',
    'full_catalog_biome_rules.json',
  ];
  for (const token of requiredMentions) {
    assert.equal(text.includes(token), true, `Expected ${DOC_REL} to mention ${token}`);
  }

  // Must not backtick ungenerated godot/data/wave_expansion_biome_catalog_v1.json path.
  assert.equal(
    /`godot\/data\/wave_expansion_biome_catalog_v1\.json`/.test(text),
    false,
    `${DOC_REL} must not backtick godot/data/wave_expansion_biome_catalog_v1.json`
  );

  const docDir = path.dirname(DOC_PATH);
  const broken = [];

  for (const m of text.matchAll(/\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
    const target = m[1].trim();
    if (/^(?:https?:|mailto:)/.test(target)) continue;
    const resolved = path.resolve(docDir, target);
    if (!fs.existsSync(resolved)) {
      broken.push({ kind: 'markdown_link', target });
    }
  }

  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    const raw = m[1].trim().replace(/:\d+(?:-\d+)?$/, '');
    if (!REPO_PATH_PREFIX_RE.test(raw)) continue;
    if (/[*{}$<>|\s]/.test(raw) || raw.includes('...')) continue;
    const repoAbs = path.join(REPO_ROOT, raw);
    const localAbs = path.resolve(docDir, raw);
    if (!fs.existsSync(repoAbs) && !fs.existsSync(localAbs)) {
      broken.push({ kind: 'backtick_path', target: raw });
    }
  }

  assert.deepEqual(broken, [], `Broken local links/paths in ${DOC_REL}: ${JSON.stringify(broken)}`);
});

test('all 3 Wave 11A-1 files pass strict text hygiene (zero spaced middots, zero Unicode emoji)', () => {
  for (const filePath of [SERVICE_PATH, DOC_PATH, TEST_PATH]) {
    const content = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(REPO_ROOT, filePath).replace(/\\/g, '/');
    const middots = content.match(SPACED_MIDDOT_RE) || [];
    const emojis = findEmojiViolations(content);
    assert.equal(middots.length, 0, `${rel} contains ${middots.length} spaced middot separator(s)`);
    assert.equal(emojis.length, 0, `${rel} contains Unicode emoji: ${emojis.join(', ')}`);
  }
});
