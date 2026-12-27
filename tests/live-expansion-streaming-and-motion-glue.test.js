/**
 * tests/live-expansion-streaming-and-motion-glue.test.js
 * Verifies live Godot runtime glue for:
 *  1) NpcAppearancePresenter <-> NpcToolInstrumentMotion equipped motion helpers
 *  2) WorldStreamingService <-> seed_wilderness_composition.gd::resolve_expansion_chunk_assets
 *     and chunk-unload / teardown lifecycle cleanup
 *  3) Complete docs/subsystems/*.md indexing (14/14 guide links) in docs/REUSE_AND_SSOT_REGISTRY.md
 *  4) Balanced GDScript syntax, zero duplicate top-level funcs, zero static Seed*Node,
 *     zero ParticleProcessMaterial, zero broken preloads/links, zero spaced middots/emoji.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

const PRESENTER_REL = 'godot/scripts/npc_appearance_presenter.gd';
const MOTION_REL = 'godot/scripts/motion/npc_tool_instrument_motion.gd';
const STREAMING_REL = 'godot/scripts/world_services/world_streaming_service.gd';
const WILDERNESS_REL = 'godot/scripts/seed_wilderness_composition.gd';
const SSOT_DOC_REL = 'docs/REUSE_AND_SSOT_REGISTRY.md';
const SUBSYSTEMS_DIR = path.join(REPO_ROOT, 'docs/subsystems');

const STATIC_SEED_NODE_RE =
  /(?::\s*|->\s*|as\s+)Seed[A-Za-z0-9_]*Node\b/;
const PARTICLE_PROCESS_RE = /\bParticleProcessMaterial\b/;
const SPACED_MIDDOT_RE = / \u00b7 /;
const EMOJI_RE = /\p{Extended_Pictographic}/gu;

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
      assert.ok(
        top && ch === top.expect,
        `${relPath}:${line} unbalanced '${ch}' (expected '${top?.expect ?? 'none'}' from line ${top?.line ?? '?'})`
      );
    }
  }
  assert.equal(stack.length, 0, `${relPath} unclosed delimiter(s): ${JSON.stringify(stack.slice(0, 3))}`);
}

function assertCleanHygiene(source, relPath) {
  assert.equal(SPACED_MIDDOT_RE.test(source), false, `${relPath} must not contain spaced middot`);
  const emojis = (source.match(EMOJI_RE) || []).filter((ch) => {
    const cp = ch.codePointAt(0);
    return cp !== 0x00a9 && cp !== 0x00ae && cp !== 0x2122;
  });
  assert.equal(emojis.length, 0, `${relPath} must not contain Unicode emoji: ${emojis.join('')}`);
}

function extractFunctionBody(source, funcName) {
  const re = new RegExp(`^(?:static\\s+)?func\\s+${funcName}\\s*\\([\\s\\S]*?(?=\\n(?:static\\s+)?func\\s+|\\nclass\\s+|$(?![\\r\\n]))`, 'm');
  const m = re.exec(source);
  assert.ok(m, `Missing function ${funcName}`);
  return m[0];
}

function extractConstDictValues(source, constName) {
  const re = new RegExp(`const\\s+${constName}\\b[^=]*=\\s*\\{`);
  const match = re.exec(source);
  assert.ok(match, `Missing const ${constName}`);
  const openIdx = match.index + match[0].length - 1;
  let depth = 0;
  let inStr = false;
  for (let i = openIdx; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '"' && source[i - 1] !== '\\') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        const block = stripGdComments(source.slice(openIdx, i + 1));
        return [...block.matchAll(/"[^"]+"\s*:\s*"([^"]+)"/g)].map((m) => m[1]);
      }
    }
  }
  assert.fail(`Unclosed const ${constName}`);
}

test('1. npc_appearance_presenter.gd wires NpcToolInstrumentMotion additively and preserves existing armory tables', () => {
  const presenterSrc = readText(PRESENTER_REL);
  const presenterCode = stripGdComments(presenterSrc);
  const motionCode = stripGdComments(readText(MOTION_REL));

  assert.match(
    presenterCode,
    /const\s+ToolInstrumentMotion\s*=\s*preload\("res:\/\/scripts\/motion\/npc_tool_instrument_motion\.gd"\)/,
    'npc_appearance_presenter.gd must preload npc_tool_instrument_motion.gd'
  );
  assert.ok(
    presenterCode.includes('static func resolve_equipped_motion_clip(item_id: String, fallback_action: String = "") -> String:'),
    'Missing resolve_equipped_motion_clip helper signature'
  );
  assert.ok(
    presenterCode.includes('static func apply_equipped_tool_or_instrument_motion('),
    'Missing apply_equipped_tool_or_instrument_motion helper signature'
  );

  const resolveBody = extractFunctionBody(presenterCode, 'resolve_equipped_motion_clip');
  assert.match(resolveBody, /ToolInstrumentMotion\.resolve_clip_id_for_item\(/);
  assert.match(resolveBody, /fallback_action/);

  const applyBody = extractFunctionBody(presenterCode, 'apply_equipped_tool_or_instrument_motion');
  assert.match(applyBody, /avatar_rig:\s*Object/);
  assert.match(applyBody, /item_id:\s*String/);
  assert.match(applyBody, /phase_t:\s*float/);
  assert.match(applyBody, /weight:\s*float\s*=\s*1\.0/);
  assert.match(applyBody, /is_instance_valid\(avatar_rig\)/);
  assert.match(applyBody, /resolve_equipped_motion_clip\(item_id\)/);
  assert.match(applyBody, /ToolInstrumentMotion\.apply_to_avatar_rig\(/);

  // Confirm delegated static helpers exist in npc_tool_instrument_motion.gd.
  assert.ok(motionCode.includes('static func resolve_clip_id_for_item('));
  assert.ok(motionCode.includes('static func apply_to_avatar_rig('));

  // Verify existing tables and resolver remain intact.
  for (const sym of [
    'const PROFESSION_ARMORY_WEAPONS',
    'const CULTURAL_BARD_INSTRUMENTS',
    'const ARTISAN_GUILD_TOOLS',
    'const REGIONAL_OFFHAND_SHIELDS',
    'const REGIONAL_RANGED_ARMS',
    'func _resolve_armory_weapon_mesh(',
  ]) {
    assert.ok(presenterCode.includes(sym), `${PRESENTER_REL} missing preserved symbol: ${sym}`);
  }

  // Every bard instrument, artisan tool, and regional offhand shield resolves in ITEM_CLIP_BINDINGS.
  const boundIds = [
    ...extractConstDictValues(presenterSrc, 'CULTURAL_BARD_INSTRUMENTS'),
    ...extractConstDictValues(presenterSrc, 'ARTISAN_GUILD_TOOLS'),
    ...extractConstDictValues(presenterSrc, 'REGIONAL_OFFHAND_SHIELDS'),
  ];
  assert.equal(boundIds.length, 18);
  for (const id of boundIds) {
    assert.ok(
      motionCode.includes(`"${id}":`),
      `npc_tool_instrument_motion.gd missing ITEM_CLIP_BINDINGS entry for ${id}`
    );
  }
});

test('2. world_streaming_service.gd wires resolve_expansion_chunk_assets with chunk-unload and teardown cleanup', () => {
  const streamingCode = stripGdComments(readText(STREAMING_REL));
  const wildernessCode = stripGdComments(readText(WILDERNESS_REL));

  assert.match(
    streamingCode,
    /const\s+WildernessComposition\s*=\s*preload\("res:\/\/scripts\/seed_wilderness_composition\.gd"\)/
  );
  assert.ok(
    wildernessCode.includes('static func resolve_expansion_chunk_assets('),
    'seed_wilderness_composition.gd must define static func resolve_expansion_chunk_assets('
  );
  assert.match(
    streamingCode,
    /var\s+_hydrated_expansion_chunks:\s*Dictionary\s*=\s*\{\}/,
    'world_streaming_service.gd must declare _hydrated_expansion_chunks: Dictionary'
  );

  const hydrateBody = extractFunctionBody(streamingCode, 'hydrate_chunk_expansion_assets');
  for (const param of [
    'chunk_key: String',
    'sub_biome_id: String',
    'polity_id: String',
    'elevation_m: float',
    'canopy_density: float',
    'region_area_tier: String',
    'danger_tier: int',
    'is_night: bool',
    'seed_val: int',
  ]) {
    assert.ok(hydrateBody.includes(param), `hydrate_chunk_expansion_assets missing param: ${param}`);
  }
  assert.match(hydrateBody, /WildernessComposition\.resolve_expansion_chunk_assets\(/);
  assert.match(hydrateBody, /_hydrated_expansion_chunks\[/);

  const unloadBody = extractFunctionBody(streamingCode, 'unload_chunk_expansion_assets');
  assert.match(unloadBody, /_hydrated_expansion_chunks\.erase\(/);

  const getterBody = extractFunctionBody(streamingCode, 'get_hydrated_expansion_chunk');
  assert.match(getterBody, /_hydrated_expansion_chunks\[/);
  assert.match(getterBody, /\.duplicate\(true\)/);

  // Live wilderness streaming hydrates expansion assets; dehydrate & teardowns clean them up.
  const singleHydrateBody = extractFunctionBody(streamingCode, '_hydrate_single_wilderness_chunk');
  assert.match(singleHydrateBody, /hydrate_chunk_expansion_assets\(/);

  const dehydrateBody = extractFunctionBody(streamingCode, 'dehydrate_wilderness_chunk_key');
  assert.match(dehydrateBody, /unload_chunk_expansion_assets\(ckey\)/);

  const cleanupWildBody = extractFunctionBody(streamingCode, 'cleanup_prop_dresser_and_wilderness');
  assert.match(cleanupWildBody, /_hydrated_expansion_chunks\.clear\(\)/);

  const cleanupRuntimeBody = extractFunctionBody(streamingCode, 'cleanup_streaming_runtime');
  assert.match(cleanupRuntimeBody, /_hydrated_expansion_chunks\.clear\(\)/);
});

test('3. All docs/subsystems/*.md guides are indexed in docs/REUSE_AND_SSOT_REGISTRY.md with zero broken links', () => {
  const ssotText = readText(SSOT_DOC_REL);
  assertCleanHygiene(ssotText, SSOT_DOC_REL);

  const sectionMatch = /^## Subsystem Architecture Guides\s*([\s\S]*?)^---/m.exec(ssotText);
  assert.ok(sectionMatch, 'Missing ## Subsystem Architecture Guides section in docs/REUSE_AND_SSOT_REGISTRY.md');
  const section = sectionMatch[1];

  const subsystemFiles = fs.readdirSync(SUBSYSTEMS_DIR).filter((f) => f.endsWith('.md')).sort();
  const links = [...section.matchAll(/^- \[[^\]]+\]\(([^)]+)\):/gm)].map((m) => m[1]);
  const subsystemLinks = links.filter((l) => l.startsWith('subsystems/'));
  assert.ok(links.length >= 15, `Expected at least 15 indexed guide links, got ${links.length}`);
  assert.equal(
    subsystemLinks.length,
    subsystemFiles.length,
    `Expected indexed subsystems/ links (${subsystemLinks.length}) to match docs/subsystems/*.md (${subsystemFiles.length})`
  );
  assert.ok(
    links.includes('subsystems/npc_diversity_and_wardrobe_guide.md'),
    'docs/REUSE_AND_SSOT_REGISTRY.md must index subsystems/npc_diversity_and_wardrobe_guide.md'
  );
  assert.ok(
    links.includes('subsystems/ecosystem_foodchain_and_migration_ai.md'),
    'docs/REUSE_AND_SSOT_REGISTRY.md must index subsystems/ecosystem_foodchain_and_migration_ai.md'
  );

  for (const relLink of links) {
    const absTarget = path.resolve(path.dirname(path.join(REPO_ROOT, SSOT_DOC_REL)), relLink);
    assert.ok(fs.existsSync(absTarget), `Broken guide link in ${SSOT_DOC_REL}: ${relLink}`);
  }

  for (const file of subsystemFiles) {
    assert.ok(
      links.includes(`subsystems/${file}`),
      `Unindexed subsystem guide docs/subsystems/${file} missing from ${SSOT_DOC_REL}`
    );
  }
});

test('4. GDScript structural sanity, preloads, and repo hygiene invariants', () => {
  const gdFiles = [PRESENTER_REL, MOTION_REL, STREAMING_REL, WILDERNESS_REL];
  for (const rel of gdFiles) {
    const src = readText(rel);
    const code = stripGdComments(src);
    assertCleanHygiene(src, rel);
    checkBalancedDelimiters(src, rel);
    assert.equal(STATIC_SEED_NODE_RE.test(code), false, `${rel} contains static Seed*Node type annotation`);
    assert.equal(PARTICLE_PROCESS_RE.test(code), false, `${rel} references ParticleProcessMaterial`);

    for (const m of code.matchAll(/preload\("res:\/\/([^"]+)"\)/g)) {
      const target = path.join(REPO_ROOT, 'godot', m[1]);
      assert.ok(fs.existsSync(target), `${rel} preload target missing: res://${m[1]}`);
    }

    const seenFuncs = new Set();
    for (const m of code.matchAll(/^(?:static\s+)?func\s+([a-zA-Z0-9_]+)\s*\(/gm)) {
      const fn = m[1];
      assert.ok(!seenFuncs.has(fn), `${rel} has duplicate top-level func: ${fn}`);
      seenFuncs.add(fn);
    }
  }

  assertCleanHygiene(readText('tests/live-expansion-streaming-and-motion-glue.test.js'), 'tests/live-expansion-streaming-and-motion-glue.test.js');
});
