/**
 * tests/wilderness-expansion-catalog-wiring.test.js
 * Structural, parity, and hygiene checks for the additive
 * WorldExpansionCatalogService wiring inside
 * godot/scripts/seed_wilderness_composition.gd.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const COMP_REL = 'godot/scripts/seed_wilderness_composition.gd';
const SERVICE_REL = 'godot/scripts/world_services/world_expansion_catalog_service.gd';
const RUST_ECO_REL = 'rust/seed_core/src/ecology_bands.rs';
const EXPANSION_CATALOG_REL = 'godot/data/wave_expansion_biome_catalog_v1.json';
const BIOME_RULES_REL = 'godot/data/full_catalog_biome_rules.json';

const STATIC_SEED_NODE_TYPE_RE =
  /(?::\s*Seed[A-Za-z0-9_]*Node\b|->\s*Seed[A-Za-z0-9_]*Node\b|\bas\s+Seed[A-Za-z0-9_]*Node\b)/;

const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

function stripGdComments(source) {
  return source
    .split(/\r?\n/)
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
  let inStr = false;
  let inTriple = false;
  let quote = '';
  let line = 1;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '\n') {
      line += 1;
      if (inStr && !inTriple) {
        inStr = false;
        quote = '';
      }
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
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) {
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
      const top = stack.pop();
      assert.ok(top && top.expect === ch, `${relPath}:${line} unmatched '${ch}'`);
    }
  }
  assert.equal(stack.length, 0, `${relPath} unclosed delimiter(s): ${JSON.stringify(stack)}`);
}

function extractArrayDigests(source, constName) {
  const re = new RegExp(`const\\s+${constName}\\b[^=]*=\\s*\\[([\\s\\S]*?)\\]`);
  const match = re.exec(source);
  assert.ok(match, `Missing const ${constName}`);
  return [...match[1].matchAll(/"([0-9a-f]{64})"/g)].map((m) => m[1]);
}

test('seed_wilderness_composition.gd wires WorldExpansionCatalogService additively with clean syntax and hygiene', () => {
  const src = readText(COMP_REL);
  const clean = stripGdComments(src);

  checkBalancedDelimiters(src, COMP_REL);

  const hygiene = findHygieneIssues(src);
  assert.equal(hygiene.spacedMiddotCount, 0, `${COMP_REL} contains spaced middots`);
  assert.equal(hygiene.emojiCount, 0, `${COMP_REL} contains Unicode emoji`);
  assert.equal(STATIC_SEED_NODE_TYPE_RE.test(clean), false, `${COMP_REL} has static Seed*Node annotation`);
  assert.equal(/\bParticleProcessMaterial\b/.test(clean), false, `${COMP_REL} uses ParticleProcessMaterial`);
  assert.equal(src.includes('c4_wildlife_deer'), false);
  assert.equal(src.includes('c2_fauna_forest_sika_deer'), false);

  const requiredTokens = [
    'const WorldExpansionCatalogServiceScript = preload("res://scripts/world_services/world_expansion_catalog_service.gd")',
    'static var _expansion_catalog_service: RefCounted = null',
    'static func get_expansion_catalog_service() -> RefCounted:',
    'static func set_expansion_catalog_service(service: RefCounted) -> void:',
    'static func select_expansion_structures(',
    'static func select_expansion_flora(',
    'static func select_expansion_fauna(',
    'static func select_expansion_camp_lair_and_props(',
    'static func resolve_expansion_chunk_assets(',
    'service.load_defaults()',
    'service.resolve_sub_biome_profile(sub_biome_id, elevation_m, canopy_density)',
    'service.select_biome_structures(',
    'service.select_biome_flora(',
    'service.select_biome_fauna_and_monsters(',
    'service.select_camp_lair_and_props(',
  ];
  for (const tok of requiredTokens) {
    assert.ok(clean.includes(tok), `${COMP_REL} missing expected wiring token: ${tok}`);
  }
});

test('all delegated WorldExpansionCatalogService methods exist and resolve_expansion_chunk_assets spans all 7 query axes', () => {
  const compSrc = stripGdComments(readText(COMP_REL));
  const serviceSrc = stripGdComments(readText(SERVICE_REL));

  const requiredServiceMethods = [
    'func load_defaults(',
    'func has_expansion_catalog() -> bool:',
    'func resolve_polity_id(raw_polity_id: String) -> String:',
    'func resolve_sub_biome_profile(',
    'func select_biome_structures(',
    'func select_biome_flora(',
    'func select_biome_fauna_and_monsters(',
    'func select_camp_lair_and_props(',
  ];
  for (const sig of requiredServiceMethods) {
    assert.ok(serviceSrc.includes(sig), `${SERVICE_REL} missing ${sig}`);
  }

  for (const axis of [
    'sub_biome_id',
    'polity_id',
    'elevation_m',
    'canopy_density',
    'region_area_tier',
    'danger_tier',
    'is_night',
  ]) {
    assert.ok(compSrc.includes(axis), `${COMP_REL} missing query axis ${axis}`);
  }

  const rules = readJson(BIOME_RULES_REL);
  const catalog = readJson(EXPANSION_CATALOG_REL);
  const canonical = Object.keys(rules.sub_biomes || {});
  assert.equal(canonical.length, 12);
  for (const sbId of canonical) {
    assert.ok(sbId in (catalog.by_sub_biome || {}), `Expansion catalog missing canonical sub-biome ${sbId}`);
  }
  assert.ok(Object.keys(catalog.assets || {}).length >= 300);
});

test('all 5 M2-09 ECO_PARITY_DIGESTS remain preserved verbatim and match Rust SYNTHETIC_PARITY_DIGESTS', () => {
  const compSrc = readText(COMP_REL);
  const rustSrc = readText(RUST_ECO_REL);
  const gdDigests = extractArrayDigests(compSrc, 'ECO_PARITY_DIGESTS');
  const rsDigests = extractArrayDigests(rustSrc, 'SYNTHETIC_PARITY_DIGESTS');

  assert.equal(gdDigests.length, 5);
  assert.deepEqual(gdDigests, [
    '1b369906e063e26a4e9d6db1fac57e969c7a2dd6613323396cbf1d271a2eb2eb',
    'fba9f0559bae5e0a0b0215be961e4226aca3de8deb391368784bff5eaa5ec18f',
    'c0ab4baa727ab0fd02c7b9a7f919fc934f376b699ea5816ee53111263def16dc',
    '772861ec7371db65cac06f4928643d40c9d49e71495ef1aeda1120146af14ebb',
    '7a07fc0717cd02d5c6d575d63416f95038ba28732fdda8b2aa4e20a0cafbaf6f',
  ]);
  assert.deepEqual(gdDigests, rsDigests);
});
