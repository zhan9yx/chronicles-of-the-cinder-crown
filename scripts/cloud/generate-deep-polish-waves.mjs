#!/usr/bin/env node
/**
 * @file scripts/cloud/generate-deep-polish-waves.mjs
 * Deterministic micro-batch partition of ALL existing creatures (creature + fauna + pet)
 * and ALL existing garments into ~24-item deep-polish QA waves
 * (`data/asset_standards/deep_polish_waves_v1.json`).
 *
 * Inputs (read-only):
 *   godot/data/full_catalog_registry.json, src/content/packs/manifest.json,
 *   data/asset_standards/world_tag_reviews.v1.json, godot/data/wardrobe_index_v1.json,
 *   godot/data/wardrobe_runtime_v1.json, godot/scripts/wardrobe_motion/cloth_motion_verdicts_v1.json
 *   + optional BLD-D2-SILHOUETTE-61 cloud intake manifest (held-back garments).
 *
 * The held-back D2 list is derived by comparing each cloud manifest file SHA-256 with the
 * file on disk (no git needed). Without the scratch manifest (e.g. a cloud repo snapshot)
 * the list previously frozen into the output JSON is reused; with neither, garments the
 * runtime fitter admits on fewer than 10 races take its place.
 *
 * CLI:
 *   node scripts/cloud/generate-deep-polish-waves.mjs [--out <json>] [--check] [--d2-manifest <path>]
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { PRIORITY_GROUPS, PRIORITY_GROUP_FOCUS, PRIORITY_GROUP_LABELS, classifyCreatureClade } from '../engineering/lib/creature-clade.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PACKS_DIR = path.join(REPO_ROOT, 'src/content/packs');
const DEFAULT_OUT = path.join(REPO_ROOT, 'data/asset_standards/deep_polish_waves_v1.json');
const DEFAULT_D2_MANIFEST = '/Users/yixuan.zhang/.gemini/antigravity/brain/d9b72b3c-9d6d-4266-981f-92a902c7d546/scratch/cloud_intake_1224_evening/extracted/bld_d2_silhouette_61/BLD_D2_SILHOUETTE_61_MANIFEST.json';
const CREATURE_CATEGORIES = ['creature', 'fauna', 'pet'];
const EXPECTED = { creatures: 408, garments: 287, creatureWaves: 17, garmentWaves: 12 };
const WAVE_SIZE = 24;
const PRIORITY_GARMENT_SLOTS = 2 * WAVE_SIZE;
const ADMITTED = new Set(['native_fit', 'adapted_fit', 'verified_layered_fit']);
const EVERYDAY_GARMENT = /^(?:apron|tunic|[a-z]*coat|dress|shirt|blouse|vest|robe|jerkin|smock|frock|gown|bodice|bib|overalls?|workwear|kirtle|surcoat|doublet|cardigan|pinafore)$/;
const GARMENT_SLOT_GROUPS = ['torso_outer', 'torso_inner', 'legs', 'cloak_back', 'head_hair', 'gloves_boots', 'waist_belt'];

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
const rel = (abs) => path.relative(REPO_ROOT, abs).split(path.sep).join('/');
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

function walkFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(abs, out);
    else if (/\.(?:m?js)$/.test(ent.name)) out.push(abs);
  }
  return out;
}

/**
 * Resolves the real source file of every id: an exact `<id>.js` file, else the most specific
 * non-index module quoting the id, else the pack module whose basename shares the most tokens,
 * else the pack index. Pack directories come from the pack manifest.
 */
function buildSourceResolver(packManifest) {
  const packDir = new Map();
  for (const pack of packManifest.packs) {
    packDir.set(pack.packId, path.dirname(path.join(PACKS_DIR, pack.modulePath)));
  }
  const filesByDir = new Map();
  const contentCache = new Map();
  const filesIn = (dir) => {
    if (!filesByDir.has(dir)) filesByDir.set(dir, fs.existsSync(dir) ? walkFiles(dir) : []);
    return filesByDir.get(dir);
  };
  const content = (abs) => {
    if (!contentCache.has(abs)) contentCache.set(abs, fs.readFileSync(abs, 'utf8'));
    return contentCache.get(abs);
  };
  const tokens = (s) => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2));
  return function resolve(id, packId, hintPath = null) {
    const dir = packDir.get(packId) || PACKS_DIR;
    const files = filesIn(dir);
    const exact = files.find((f) => path.basename(f).replace(/\.m?js$/, '') === id);
    if (exact) return { sourceFile: rel(exact), resolution: 'exact_file' };
    const quoted = files.filter((f) => {
      const text = content(f);
      return text.includes(`'${id}'`) || text.includes(`"${id}"`) || text.includes(`\`${id}\``);
    });
    const nonIndex = quoted.filter((f) => !/^index\.m?js$/.test(path.basename(f)));
    if (nonIndex.length) {
      nonIndex.sort((a, b) => content(a).length - content(b).length || a.localeCompare(b));
      return { sourceFile: rel(nonIndex[0]), resolution: 'literal_id' };
    }
    const idTokens = tokens(id);
    let best = null;
    let bestScore = 0;
    for (const f of files) {
      if (/^index\.m?js$/.test(path.basename(f))) continue;
      let score = 0;
      for (const t of tokens(path.basename(f).replace(/\.m?js$/, ''))) if (idTokens.has(t)) score += 1;
      if (score > bestScore || (score === bestScore && score > 0 && f.localeCompare(best) < 0)) { best = f; bestScore = score; }
    }
    if (best) return { sourceFile: rel(best), resolution: 'token_match' };
    if (quoted.length) return { sourceFile: rel(quoted[0]), resolution: 'pack_index_literal' };
    if (hintPath && fs.existsSync(path.join(REPO_ROOT, hintPath))) return { sourceFile: hintPath, resolution: 'wardrobe_index_source' };
    const index = files.find((f) => /^index\.m?js$/.test(path.basename(f)));
    if (index) return { sourceFile: rel(index), resolution: 'pack_index' };
    return { sourceFile: null, resolution: 'unresolved' };
  };
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/**
 * Lane packing for the user's priority order: W01 horses/deer/donkeys, W02 pachyderms plus
 * livestock, W03 fey/folkloric humanoids, W04 the fey remainder plus goblins/giants. Ungulate
 * overflow follows immediately so every hoofed creature lands in the first waves; all other
 * clades follow in PRIORITY_GROUPS order, chunked at WAVE_SIZE.
 */
function packCreatureLanes(sorted) {
  const pools = new Map(PRIORITY_GROUPS.map((g) => [g, sorted.filter((c) => c.priorityGroup === g)]));
  const take = (group, n) => pools.get(group).splice(0, Math.max(0, n));
  const lanes = [
    ['ungulate_core', 'ungulate_livestock'],
    ['pachyderm_heavy', 'ungulate_livestock'],
    ['humanoid_fey'],
    ['humanoid_fey', 'humanoid_other'],
  ];
  const waves = [];
  for (const lane of lanes) {
    const wave = [];
    for (const group of lane) wave.push(...take(group, WAVE_SIZE - wave.length));
    if (wave.length) waves.push(wave);
  }
  const rest = ['ungulate_core', 'ungulate_livestock', 'pachyderm_heavy', ...PRIORITY_GROUPS.filter((g) => !g.startsWith('ungulate') && g !== 'pachyderm_heavy')]
    .flatMap((g) => take(g, Infinity));
  const tail = waves.length && waves[waves.length - 1].length < WAVE_SIZE ? waves.pop() : [];
  return [...waves, ...chunk([...tail, ...rest], WAVE_SIZE)];
}

function countBy(items, key) {
  const out = {};
  for (const it of items) out[it[key]] = (out[it[key]] || 0) + 1;
  return out;
}

/** Held-back D2 garments: cloud manifest entries whose shipped bytes did not land on disk. */
function resolveD2Holdback(manifestPath, outPath, garmentIds) {
  if (manifestPath && fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const held = [];
    for (const entry of manifest.entries || []) {
      const abs = path.join(REPO_ROOT, entry.file || '');
      const landed = entry.file && fs.existsSync(abs) && sha256(fs.readFileSync(abs)) === entry.sha256;
      if (!landed && garmentIds.has(entry.id)) held.push(entry.id);
    }
    return { ids: held.sort(), source: `cloud_manifest:${manifest.waveId || 'BLD-D2-SILHOUETTE-61'}:sha256_not_landed` };
  }
  if (outPath && fs.existsSync(outPath)) {
    try {
      const prior = JSON.parse(fs.readFileSync(outPath, 'utf8'));
      const ids = (prior.garments?.d2HoldbackIds || []).filter((id) => garmentIds.has(id));
      if (ids.length) return { ids: [...ids].sort(), source: 'frozen_previous_output' };
    } catch {
      // fall through to the admission fallback
    }
  }
  return { ids: [], source: 'unavailable_fallback_low_runtime_admission' };
}

function garmentSlotGroup(meta, id) {
  const host = meta?.host_slot;
  const mount = meta?.mount_slot;
  if (host === 'cloak_backpiece' || mount === 'cape') return 'cloak_back';
  if (host === 'upper_outfit') return (meta.layer ?? 2) >= 3 ? 'torso_outer' : 'torso_inner';
  if (host === 'lower_outfit') return 'legs';
  if (host === 'headwear_hat' || host === 'hair' || host === 'face_accessory') return 'head_hair';
  if (host === 'footwear_shoes' || /(?:^|_)(?:glove|gloves|gauntlet|gauntlets|boot|boots)(?:_|$)/.test(id)) return 'gloves_boots';
  if (host === 'waist_ornament') return 'waist_belt';
  return 'torso_outer';
}

export function generateDeepPolishWaves({ outPath = DEFAULT_OUT, d2ManifestPath = DEFAULT_D2_MANIFEST } = {}) {
  const registry = readJson('godot/data/full_catalog_registry.json');
  const packManifest = readJson('src/content/packs/manifest.json');
  const tagReviews = readJson('data/asset_standards/world_tag_reviews.v1.json');
  const wardrobeIndex = readJson('godot/data/wardrobe_index_v1.json');
  const wardrobeRuntime = readJson('godot/data/wardrobe_runtime_v1.json');
  const clothVerdicts = readJson('godot/scripts/wardrobe_motion/cloth_motion_verdicts_v1.json');
  const resolveSource = buildSourceResolver(packManifest);
  const reviewById = new Map(tagReviews.entries.map((r) => [r.assetId, r]));
  const registryIds = new Set(registry.entries.map((e) => e.id));

  // ---------------- Creatures ----------------
  const creatureEntries = registry.entries.filter((e) => CREATURE_CATEGORIES.includes(e.category));
  const creatures = creatureEntries.map((e) => {
    const review = reviewById.get(e.id);
    const worldTags = [review?.world?.role, ...(review?.world?.biomes || [])].filter(Boolean);
    const clade = classifyCreatureClade({ id: e.id, tags: e.tags, worldTags });
    const src = resolveSource(e.id, e.packId);
    return {
      id: e.id,
      category: e.category,
      packId: e.packId,
      sourceFile: src.sourceFile,
      sourceResolution: src.resolution,
      priorityGroup: clade.group,
      clade: clade.clade,
      matchedToken: clade.token,
      worldRole: review?.world?.role ?? null,
      _rank: clade.rank,
      _hint: clade.hintRank,
    };
  });
  creatures.sort((a, b) => a._rank - b._rank || a._hint - b._hint || a.id.localeCompare(b.id));
  const creatureWaves = packCreatureLanes(creatures).map((items, i) => {
    const groups = countBy(items, 'priorityGroup');
    const lead = Object.entries(groups).sort((a, b) => b[1] - a[1] || PRIORITY_GROUPS.indexOf(a[0]) - PRIORITY_GROUPS.indexOf(b[0]))[0][0];
    const ordered = PRIORITY_GROUPS.filter((g) => groups[g]);
    return {
      waveId: `CREATURE-DEEP-QA-W${String(i + 1).padStart(2, '0')}`,
      theme: PRIORITY_GROUP_LABELS[lead],
      focus: ordered.map((g) => PRIORITY_GROUP_FOCUS[g]),
      priorityGroups: groups,
      itemCount: items.length,
      items: items.map(({ _rank, _hint, ...rest }) => rest),
    };
  });

  // ---------------- Garments ----------------
  const garmentEntries = registry.entries.filter((e) => e.category === 'garment');
  const garmentIds = new Set(garmentEntries.map((e) => e.id));
  const indexById = new Map(wardrobeIndex.wearables.map((w) => [w.id, w]));
  const runtimeItems = wardrobeRuntime.items || {};
  const verdictItems = clothVerdicts.items || {};
  const d2 = resolveD2Holdback(d2ManifestPath, outPath, garmentIds);
  const d2Set = new Set(d2.ids);
  const garments = garmentEntries.map((e) => {
    const record = indexById.get(e.id);
    const runtime = runtimeItems[e.id];
    const indexAdmitted = (record?.compatibility || []).filter((c) => ADMITTED.has(c.fourLayer?.status ?? c.status)).length;
    const runtimeAdmitted = Object.values(runtime?.pairs || {}).filter((p) => p?.ok !== false).length;
    const tokens = e.id.toLowerCase().split('_');
    const everyday = tokens.some((t) => EVERYDAY_GARMENT.test(t));
    const src = resolveSource(e.id, e.packId, record?.sourcePath || null);
    const flags = [];
    if (d2Set.has(e.id)) flags.push('d2_holdback');
    if (record?.schema?.status && record.schema.status !== 'passed') flags.push('schema_failed');
    if (indexAdmitted === 0) flags.push('fitter_zero_admission');
    if (runtimeAdmitted < 10) flags.push('runtime_admission_lt10');
    if (runtime?.reason) flags.push(runtime.reason);
    if (verdictItems[e.id]?.verdict) flags.push(`cloth:${verdictItems[e.id].verdict}`);
    let priorityTier = 9;
    if (d2Set.has(e.id)) priorityTier = 0;
    else if (runtimeAdmitted < 10 && everyday && runtime?.host_slot !== 'hair') priorityTier = 1;
    else if (indexAdmitted === 0 || record?.schema?.status === 'failed') priorityTier = 2;
    return {
      id: e.id,
      packId: e.packId,
      sourceFile: src.sourceFile,
      sourceResolution: src.resolution,
      hostSlot: runtime?.host_slot ?? record?.hostSlot ?? e.slot ?? null,
      mountSlot: runtime?.mount_slot ?? record?.mountSlot ?? null,
      layer: runtime?.layer ?? record?.layer ?? null,
      slotGroup: garmentSlotGroup(runtime || { host_slot: record?.hostSlot, mount_slot: record?.mountSlot, layer: record?.layer }, e.id),
      everydayNpcWear: everyday,
      indexAdmittedRaces: indexAdmitted,
      runtimeAdmittedRaces: runtimeAdmitted,
      flags,
      _tier: priorityTier,
    };
  });
  const byPriority = (a, b) => a._tier - b._tier || a.runtimeAdmittedRaces - b.runtimeAdmittedRaces || a.id.localeCompare(b.id);
  const priorityPool = garments.filter((g) => g._tier < 9).sort(byPriority);
  const priority = priorityPool.slice(0, PRIORITY_GARMENT_SLOTS);
  const prioritySet = new Set(priority.map((g) => g.id));
  const rest = garments.filter((g) => !prioritySet.has(g.id)).sort((a, b) =>
    GARMENT_SLOT_GROUPS.indexOf(a.slotGroup) - GARMENT_SLOT_GROUPS.indexOf(b.slotGroup) ||
    a.runtimeAdmittedRaces - b.runtimeAdmittedRaces || a.id.localeCompare(b.id));
  const garmentOrder = [...priority.map((g) => ({ ...g, waveLane: 'priority_fit_regression' })), ...rest.map((g) => ({ ...g, waveLane: 'slot_sweep' }))];
  const garmentWaves = chunk(garmentOrder, WAVE_SIZE).map((items, i) => {
    const lanes = countBy(items, 'waveLane');
    const groups = countBy(items, 'slotGroup');
    const isPriority = (lanes.priority_fit_regression || 0) >= items.length / 2;
    return {
      waveId: `NPC-GARMENT-FIT-QA-W${String(i + 1).padStart(2, '0')}`,
      theme: isPriority
        ? 'Priority fit regressions: D2 holdbacks, low runtime race admission, everyday NPC aprons/tunics/coats/dresses'
        : `Slot sweep: ${GARMENT_SLOT_GROUPS.filter((g) => groups[g]).join(', ')}`,
      slotGroups: groups,
      itemCount: items.length,
      items: items.map(({ _tier, ...restItem }) => restItem),
    };
  });

  // ---------------- Invariants ----------------
  const verify = (label, items, expected, waves, expectedWaves) => {
    const ids = items.map((it) => it.id);
    const unique = new Set(ids);
    const errors = [];
    if (ids.length !== expected) errors.push(`${label}: ${ids.length} items, expected ${expected}`);
    if (unique.size !== ids.length) errors.push(`${label}: ${ids.length - unique.size} duplicates`);
    if (waves.length !== expectedWaves) errors.push(`${label}: ${waves.length} waves, expected ${expectedWaves}`);
    for (const it of items) {
      if (!registryIds.has(it.id)) errors.push(`${label}: ${it.id} missing from full_catalog_registry`);
      if (!it.sourceFile || !it.sourceFile.startsWith('src/content/packs/') || !fs.existsSync(path.join(REPO_ROOT, it.sourceFile))) {
        errors.push(`${label}: ${it.id} has no real sourceFile`);
      }
    }
    return errors;
  };
  const allCreatureItems = creatureWaves.flatMap((w) => w.items);
  const allGarmentItems = garmentWaves.flatMap((w) => w.items);
  const errors = [
    ...verify('creatures', allCreatureItems, creatureEntries.length, creatureWaves, Math.ceil(creatureEntries.length / WAVE_SIZE)),
    ...verify('garments', allGarmentItems, garmentEntries.length, garmentWaves, Math.ceil(garmentEntries.length / WAVE_SIZE)),
  ];

  const doc = {
    schemaVersion: 1,
    planId: 'deep_polish_waves_v1',
    policy: '2026-12-24 existing-asset micro-batch deep polish: creature and garment volume expansion paused',
    generator: 'scripts/cloud/generate-deep-polish-waves.mjs',
    inputs: {
      fullCatalogRegistrySha256: registry.contentSha256 ?? null,
      wardrobeIndexSchema: wardrobeIndex.schemaVersion ?? null,
      wardrobeRuntimeSchema: wardrobeRuntime.schema ?? null,
      clothVerdictSchema: clothVerdicts.schema ?? null,
    },
    microBatch: {
      qaItemsPerWave: WAVE_SIZE,
      qaMaxParallelSubagents: 10,
      qaItemsPerSubagent: '2-3',
      builderItemsPerSubagent: '1-2',
      creatureQaTool: 'node scripts/engineering/render-creature-motion-filmstrip.mjs --entry <id> --all-actions --frames 8 --anatomy-closeups --out-dir <dir>',
      garmentQaTool: 'node scripts/engineering/render-garment-fit-sheet.mjs --entry <id> --out <png> --json-out <json> --races human_male,human_female,elf_female,catfolk_male',
      builderRegressionGates: [
        'node scripts/export/wardrobe/compile-wardrobe-index.mjs --mode legacy',
        'node scripts/engineering/check-wardrobe-motion.mjs --summary',
      ],
      relay: 'QA and Builder chain the next wave from this whiteboard without pausing to ask the user',
    },
    creatures: {
      total: allCreatureItems.length,
      categories: countBy(allCreatureItems, 'category'),
      waveCount: creatureWaves.length,
      priorityGroups: countBy(allCreatureItems, 'priorityGroup'),
      qualityFloor: ['cfam_goblin_camp_scavenger', 'cfam_goblin_elite_hierarchy', 'c7_face_woodland_giant', 'c2_rc_race_frostspine_goliath'],
      waves: creatureWaves,
    },
    garments: {
      total: allGarmentItems.length,
      waveCount: garmentWaves.length,
      d2HoldbackSource: d2.source,
      d2HoldbackIds: d2.ids,
      slotGroups: countBy(allGarmentItems, 'slotGroup'),
      waves: garmentWaves,
    },
    invariants: {
      creatureUnion: new Set(allCreatureItems.map((i) => i.id)).size,
      garmentUnion: new Set(allGarmentItems.map((i) => i.id)).size,
      duplicates: allCreatureItems.length + allGarmentItems.length - new Set([...allCreatureItems, ...allGarmentItems].map((i) => i.id)).size,
      errors,
    },
  };
  return doc;
}

function main() {
  const { values } = parseArgs({
    options: {
      out: { type: 'string' },
      check: { type: 'boolean', default: false },
      'd2-manifest': { type: 'string' },
      help: { type: 'boolean', default: false },
    },
  });
  if (values.help) {
    console.log('Usage: node scripts/cloud/generate-deep-polish-waves.mjs [--out <json>] [--check] [--d2-manifest <path>]');
    return;
  }
  const outPath = path.resolve(values.out || DEFAULT_OUT);
  const doc = generateDeepPolishWaves({ outPath, d2ManifestPath: values['d2-manifest'] || DEFAULT_D2_MANIFEST });
  const text = JSON.stringify(doc, null, 1) + '\n';
  if (/ · |\p{Extended_Pictographic}/u.test(text)) throw new Error('Output contains spaced middots or emoji');
  if (doc.invariants.errors.length) {
    for (const err of doc.invariants.errors) console.error(`[deep-polish-waves] ${err}`);
    process.exitCode = 1;
  }
  if (values.check) {
    const current = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : '';
    if (current !== text) {
      console.error(`[deep-polish-waves] ${rel(outPath)} is stale; re-run without --check`);
      process.exitCode = 1;
      return;
    }
    console.log(`[deep-polish-waves] ${rel(outPath)} up to date`);
    return;
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, text);
  const cw = doc.creatures.waves.map((w) => `${w.waveId.slice(-3)}:${w.itemCount}`).join(' ');
  const gw = doc.garments.waves.map((w) => `${w.waveId.slice(-3)}:${w.itemCount}`).join(' ');
  console.log(`[deep-polish-waves] creatures ${doc.creatures.total} in ${doc.creatures.waveCount} waves (${cw})`);
  console.log(`[deep-polish-waves] garments ${doc.garments.total} in ${doc.garments.waveCount} waves (${gw}); D2 holdback ${doc.garments.d2HoldbackIds.length} via ${doc.garments.d2HoldbackSource}`);
  console.log(`[deep-polish-waves] wrote ${rel(outPath)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
