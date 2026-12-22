import { findReachableModules } from '../scan-modules.mjs';

const directory = 'src/content/packs/';
const manifestPath = directory + 'manifest.json';
const sorted = values => [...values].sort();
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const safePath = path => typeof path === 'string' && !/[\\\0]/.test(path) &&
  path.split('/').every(part => part && part !== '.' && part !== '..');
const documentation = path => /^(?:docs\/.+|README|CHANGELOG|CONTRIBUTING)\.md$/i.test(path);
const infrastructure = /^(?:src\/(?:core|contracts|registry|avatar)\/|src\/content\/packs\/(?:PackLoader|PackRegistry|index)\.js$)/;
const gate = /^(?:scripts\/|docs\/(?:engineering|voxel_v3(?:_waves)?)\/|docs\/architecture_research\/semantic_material_table\.json$|data\/(?:asset_standards|motion_library|characters)\/|\.github\/|(?:package(?:-lock)?\.json|vite(?:\.pages)?\.config\.js)$)/;

// PackLoader and PackRegistry load packs dynamically by design; editing either file
// forces full mode via `infrastructure`, so their own runtime dynamic import must not
// poison unrelated leaf edits reachable through shared constant imports.
const dynamicLoaderInfra = new Set([
  'src/content/packs/PackLoader.js',
  'src/content/packs/PackRegistry.js',
]);

export const ASSET_DOMAINS = Object.freeze([
  'building',
  'creature',
  'garment',
  'humanoid',
  'motion',
  'standards',
  'vessel',
]);

const DOMAIN_PATH_PATTERNS = Object.freeze({
  creature: [
    /^src\/content\/packs\/(?:fauna|monsters|pets)\//i,
    /(?:^|\/)(?:cfam|c2_fauna|c2_mon|c4_wildlife|c5_fau|c7_life|creature|monster|fauna|pet)[_a-z0-9-]*\.m?js$/i,
    /^data\/asset_standards\/creatures\.v1\.json$/i,
    /^scripts\/engineering\/(?:check-creature-actions|lib\/v3-anatomy)\.mjs$/i,
    /^src\/ai\/ecology\//i,
  ],
  garment: [
    /^src\/content\/packs\/wardrobe\//i,
    /(?:^|\/)(?:garment|wearable|wardrobe|cloth|drape|deel|cloak|tunic|trouser|footwear|headwear)[_a-z0-9-]*\.(?:m?js|json)$/i,
    /^src\/avatar\/(?:WearableMounts|WearablePreview|DrapeCadence|DrapeZones|SteppeNomadDeel|FirstPersonViewmodel)\.js$/i,
    /^data\/asset_standards\/garments\.v1\.json$/i,
    /^data\/characters\/(?:garment\.schema|slot_mapping|cultural_wardrobes|steppe_outfits)\.json$/i,
    /^scripts\/(?:engineering\/lib\/garment-shape-audit|export\/lib\/garment-validation)\.mjs$/i,
    /^godot\/scripts\/(?:wearable_fitter|garment_mount_transaction|seed_wardrobe_1p_sync|xpbd_cloth_collider)\.gd$/i,
  ],
  humanoid: [
    /^src\/content\/packs\/races_classes\//i,
    /^src\/content\/packs\/fauna\/hero_avatar_exemplars\//i,
    /^src\/content\/packs\/shared\/FacialExpressionContract\.js$/i,
    /^src\/avatar\/(?:CharacterAssembler|HeadModule|HumanoidBodyCage|AppearanceComponents|AppearancePalette|ExpressionBinding|PlayableAvatarRig|RaceAppearanceAdapter|ReusableHumanoidAnatomyCore|SteppeNomadBody|SteppeNomadFalconer|WearableAvatarExemplar)\.js$/i,
    /^data\/asset_standards\/(?:humanoids|components)\.v1\.json$/i,
    /^data\/characters\/(?:appearance\.schema|body_profiles|face_profiles|hero_appearance_profiles|race_appearance_profiles|rig_profiles|palette_sets)\.json$/i,
    /^godot\/scripts\/(?:character_assembler|character_customizer|appearance_draft|npc_appearance_presenter|character_replication|character_save_adapter|facial_channels)\.gd$/i,
  ],
  vessel: [
    /^src\/content\/packs\/(?:maritime|vehicles)\//i,
    /^src\/content\/packs\/cultures\/greyharbor_shipyard_admiralty\//i,
    /(?:^|\/)(?:vessel|vessels|ship|boat|hull|vehicle|vehicles|airship|carriage|wagon)[_a-z0-9-]*\.m?js$/i,
    /^data\/asset_standards\/vehicles\.v1\.json$/i,
  ],
  building: [
    /^src\/content\/packs\/(?:buildings_civic|buildings_rural|settlement_layouts|labyrinth_structures|premises|complex_prototypes)\//i,
    /(?:^|\/)(?:la\d+|p3b|p4s2|p5b|p4b|r18|cx)_[a-z0-9_]+\.m?js$/i,
    /^src\/core\/ArchitecturalRelief\.js$/i,
    /^data\/asset_standards\/buildings\.v1\.json$/i,
    /^scripts\/engineering\/check-asset-quality-regression\.mjs$/i,
  ],
  motion: [
    /^src\/core\/creature_motion\//i,
    /^src\/dev\/(?:MotionPreview|showcase\/MotionStageV2)\.js$/i,
    /^data\/motion_library\//i,
    /^scripts\/(?:engineering\/check-motion-quality|export\/compile-motion-program|export\/lib\/motion-v2-compiler|export\/lib\/motion-contract)\.mjs$/i,
    /^godot\/scripts\/creature_animator\.gd$/i,
    /^rust\/seed_core\/src\/.*action_vocab\.rs$/i,
    /^src\/ai\/ecology\/families\/ActivityMatrix\.js$/i,
  ],
  standards: [
    /^data\/asset_standards\//i,
    /^docs\/architecture_research\/semantic_material_table\.json$/i,
    /^scripts\/engineering\/(?:check-asset-standard|plan-asset-checks|lib\/asset-impact|lib\/asset-standard-registry|lib\/category-standard-checks|lib\/character-standard-checks|check-no-new-pack-three)\.mjs$/i,
  ],
});

const DOMAIN_PACK_PATTERNS = Object.freeze({
  creature: /(?:fauna|wildlife|monster|pet|beast|creature|ecology)/i,
  garment: /(?:wardrobe|garment|wearable|outfit|clothing)/i,
  humanoid: /(?:race|class|humanoid|hero_avatar|avatar)/i,
  vessel: /(?:maritime|vessel|shipyard|vehicle|fleet)/i,
  building: /(?:building|settlement|labyrinth|premise|civic|rural|hall|citadel|estate)/i,
  motion: /(?:motion|creature_motion|ecology)/i,
});

/**
 * Classifies changed repo-relative paths and affected pack IDs into canonical
 * asset engineering domains (`building`, `creature`, `garment`, `humanoid`,
 * `motion`, `standards`, `vessel`) so CI selects exact domain validators.
 */
export function classifyChangedAssetDomains(paths = [], packs = []) {
  const domains = new Set();
  for (const rawPath of paths) {
    if (typeof rawPath !== 'string' || !rawPath) continue;
    for (const [domain, patterns] of Object.entries(DOMAIN_PATH_PATTERNS)) {
      if (patterns.some(re => re.test(rawPath))) {
        domains.add(domain);
      }
    }
  }
  for (const packId of packs) {
    if (typeof packId !== 'string' || !packId) continue;
    for (const [domain, re] of Object.entries(DOMAIN_PACK_PATTERNS)) {
      if (re.test(packId)) {
        domains.add(domain);
      }
    }
  }
  return sorted(domains);
}

/**
 * Returns deterministic domain-targeted validator & test commands.
 * Never embeds `--pack ` flags so incremental pack commands keep their exact contract.
 */
export function domainCheckCommands(domains = [], mode = 'incremental') {
  if (mode === 'none') return [];
  const list = [];
  const add = cmd => {
    if (!list.includes(cmd)) list.push(cmd);
  };

  add('node scripts/engineering/check-no-new-pack-three.mjs');
  add('node scripts/engineering/check-asset-standard.mjs --self-check --json');

  const domainSet = new Set(domains);
  if (domainSet.has('creature')) {
    add('node scripts/engineering/check-asset-standard.mjs --domain creature --json');
    add('node scripts/engineering/check-motion-quality.mjs --self-check');
    add('node scripts/engineering/check-motion-quality.mjs --parity-only');
    add('node --test tests/category-standard-checks.test.js tests/anatomy-loft-v2.test.js');
  }
  if (domainSet.has('garment')) {
    add('node scripts/engineering/check-asset-standard.mjs --domain garment --json');
    add('node --test tests/character-standard-checks.test.js tests/character-v2-schema.test.js');
  }
  if (domainSet.has('humanoid')) {
    add('node scripts/engineering/check-asset-standard.mjs --domain humanoid --json');
    add('node --test tests/character-standard-checks.test.js tests/character-v2-schema.test.js tests/facial-expression-contract.test.js');
  }
  if (domainSet.has('vessel')) {
    add('node scripts/engineering/check-asset-standard.mjs --domain vessel --json');
    add('node --test tests/category-standard-checks.test.js');
  }
  if (domainSet.has('building')) {
    add('node scripts/engineering/check-asset-standard.mjs --domain building --json');
    add('node scripts/engineering/check-asset-quality-regression.mjs --self-check');
    add('node --test tests/category-standard-checks.test.js');
  }
  if (domainSet.has('motion')) {
    add('node scripts/export/compile-motion-program.mjs --check');
    add('node scripts/engineering/check-motion-quality.mjs --self-check');
    add('node scripts/engineering/check-motion-quality.mjs --parity-only');
    add('node --test tests/motion-v2-schema.test.js');
  }
  if (domainSet.has('standards') || mode === 'full') {
    add('node scripts/engineering/check-asset-standard.mjs --domain all --json');
    add('node --test tests/asset-standard-registry.test.js tests/category-standard-checks.test.js tests/character-standard-checks.test.js tests/asset-standard-integration.test.js');
  }

  return list;
}

// Development feedback only. The release checklist and visual review always apply.
function checks(mode, packs, domains = []) {
  if (mode === 'none') return [];
  const commands = ['npm run eng:packs', 'npm run eng:routes', 'npm run eng:atoms'];
  if (mode === 'full') {
    commands.push('npm run eng:v3-admission -- --strict-v3', 'npm run eng:v3-scan -- --all-v3 --json',
      'node scripts/engineering/inspect-fused-assets.mjs --all --json');
  } else {
    for (const id of packs) {
      commands.push('npm run eng:v3-admission -- --pack ' + id + ' --strict-v3',
        'npm run eng:v3-scan -- --pack ' + id + ' --json');
    }
  }
  const testFiles = [
    'tests/asset-pipeline.test.js',
    'tests/atomic-interaction.test.js',
    'tests/asset-nextgen-runtime.test.js',
    'tests/wp/I7/route-c-c7-pack-consumer.test.js',
  ];
  for (const cmd of domainCheckCommands(domains, mode)) {
    if (cmd.startsWith('node --test ')) {
      for (const file of cmd.slice('node --test '.length).trim().split(/\s+/)) {
        if (file && !testFiles.includes(file)) testFiles.push(file);
      }
      continue;
    }
    if (!commands.includes(cmd)) commands.push(cmd);
  }
  commands.push('node --test ' + testFiles.join(' '));
  return commands;
}

// Do not import the live registry here. A broken checkout must still yield a full plan.
function catalog(manifest, reject) {
  const rows = Array.isArray(manifest) ? manifest : manifest?.packs;
  const byId = new Map(), entries = new Map();
  if (!Array.isArray(rows) || ['schemaVersion', 'contractVersion'].some(key =>
    Object.hasOwn(manifest, key) && manifest[key] !== 1)) {
    reject('invalid manifest');
    return { byId, entries };
  }
  for (const row of rows) {
    const id = row?.packId, path = row?.modulePath ?? row?.path;
    if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9_.:-]{1,95}$/.test(id) || byId.has(id) ||
        typeof path !== 'string' || !/^\.\/[a-zA-Z0-9._/-]+\.m?js$/.test(path) || !safePath(path.slice(2))) {
      reject('invalid or duplicate manifest entry');
      continue;
    }
    const file = directory + path.slice(2);
    if (entries.has(file)) reject('ambiguous entry ' + file);
    // Both V3 gates iterate the whole manifest, including disabled records.
    entries.set(file, id);
    byId.set(id, row);
  }
  const { packs, ...metadata } = Array.isArray(manifest) ? {} : manifest;
  return { byId, entries, metadata };
}

// scan-modules records static imports in both directions. Include literal lazy
// edges in both maps too. A variable import in ANY pack can conceal a shared
// dependency, even when a different pack is the only known user of the edit.
function graphOf(scan, entries, reject) {
  const modules = scan?.modules;
  const tables = [scan?.staticEdges, scan?.dynamicImports, scan?.unresolvedImports];
  if (!record(modules) || tables.some(rows => rows !== undefined && !Array.isArray(rows))) {
    reject('missing module graph');
    return null;
  }
  const files = Object.keys(modules);
  if (scan.summary?.totalJsFiles !== undefined && scan.summary.totalJsFiles !== files.length)
    reject('incomplete module graph');
  const forward = new Map(files.map(file => [file, new Set()]));
  const reverse = new Map(files.map(file => [file, new Set()]));
  const uncertain = new Set();
  function unknown(from) {
    if (forward.has(from)) uncertain.add(from);
    else reject('unknown importer');
  }
  function edge(from, to) {
    if (!forward.has(from)) return reject('missing importer ' + from);
    if (!reverse.has(to)) return unknown(from);
    forward.get(from).add(to);
    reverse.get(to).add(from);
  }
  function dynamic(from, dep) {
    if (!dep || dep.isLiteral === false || dep.exists === false ||
        dep.kind === 'dynamic-expression' || dep.kind === 'unresolved') {
      unknown(from);
    } else if (dep.kind !== 'external') {
      edge(from, dep.resolved);
    }
  }
  for (const file of files) {
    const mod = modules[file];
    if (!safePath(file) || !record(mod) || (mod.path !== undefined && mod.path !== file) ||
        [mod.staticImports, mod.importedBy, mod.dynamicImports].some(v => v !== undefined && !Array.isArray(v)) ||
        !(mod.staticImports || mod.importedBy || scan.staticEdges)) {
      reject('invalid module ' + file);
      continue;
    }
    for (const target of mod.staticImports ?? []) edge(file, target);
    for (const caller of mod.importedBy ?? []) edge(caller, file);
    for (const dep of mod.dynamicImports ?? []) dynamic(file, dep);
  }
  for (const dep of scan.staticEdges ?? []) edge(dep?.from, dep?.to);
  for (const dep of scan.dynamicImports ?? []) dynamic(dep?.from, dep);
  for (const dep of scan.unresolvedImports ?? []) unknown(dep?.from);
  for (const file of entries.keys()) {
    if (!forward.has(file)) reject('missing entry ' + file);
    for (const path of findReachableModules(file, forward)) {
      if (uncertain.has(path) && !dynamicLoaderInfra.has(path)) {
        reject('unresolved dependency in ' + path);
      }
    }
  }
  return { modules, reverse, entries };
}

/**
 * before/after are scan-modules inventories, optionally carrying a content
 * digest per module. changed contains repo-relative paths (both ends of moves).
 * Affected pack IDs and changed paths are sorted independently of traversal order.
 */
export function assetImpact({ before, after, changed, manifest, previousManifest }) {
  const paths = new Set(), reasons = new Set(), affected = new Set();
  let full = false;
  function reject(reason) {
    full = true;
    reasons.add(reason);
  }
  function result(mode, ids) {
    const packs = sorted(ids);
    const sortedPaths = sorted(paths);
    const domains = mode === 'none'
      ? []
      : classifyChangedAssetDomains(sortedPaths, mode === 'incremental' ? packs : []);
    return {
      mode,
      packs,
      paths: sortedPaths,
      reasons: sorted(reasons),
      commands: checks(mode, packs, domains),
    };
  }

  if (!Array.isArray(changed)) reject('unknown changes');
  else for (const path of changed) {
    if (!safePath(path)) reject('invalid change path');
    else paths.add(path);
  }
  const current = catalog(manifest, reject);
  if (!before) reject('unknown base');
  else if (!after) reject('unknown working tree');
  if (full) return result('full', current.byId.keys());
  const previous = catalog(previousManifest, reject);
  if (record(previousManifest) && record(manifest) &&
      JSON.stringify(previous.metadata) !== JSON.stringify(current.metadata)) {
    paths.add(manifestPath);
    reject('manifest metadata changed');
  }
  const old = graphOf(before, previous.entries, reject);
  const next = graphOf(after, current.entries, reject);
  if (!old || !next) return result('full', current.byId.keys());

  for (const path of new Set([...old.reverse.keys(), ...next.reverse.keys()])) {
    const a = old.modules[path], b = next.modules[path];
    if (!a || !b || a.digest !== b.digest) paths.add(path);
  }
  for (const id of new Set([...previous.byId.keys(), ...current.byId.keys()])) {
    const a = previous.byId.get(id), b = current.byId.get(id);
    if (JSON.stringify(a) === JSON.stringify(b)) continue;
    paths.add(manifestPath);
    if (!b) reject('removed pack ' + id);
    else {
      affected.add(id);
      reasons.add('manifest changed for ' + id);
    }
  }
  if (paths.has(manifestPath) && !affected.size) reject('unattributed manifest change');

  for (const path of paths) {
    if (path === manifestPath || documentation(path)) continue;
    if (gate.test(path)) {
      reject('gate or configuration ' + path);
      continue;
    }
    if (infrastructure.test(path)) {
      reject('shared infrastructure ' + path);
      continue;
    }
    let found = false;
    for (const graph of [old, next]) {
      for (const importer of findReachableModules(path, graph.reverse)) {
        const id = graph.entries.get(importer);
        if (!id) continue;
        found = true;
        affected.add(id);
        reasons.add(path + ' -> ' + id);
      }
    }
    if (!found) reject('outside proven pack dependencies ' + path);
  }
  if (full) return result('full', current.byId.keys());
  if (affected.size) return result('incremental', affected);
  reasons.add(paths.size ? 'documentation only' : 'no changes');
  return result('none', []);
}

/**
 * Extended impact plan returning both the strict 5-key `assetImpact` payload
 * and the classified `domains` array for unified CI orchestration.
 */
export function planAssetChecksDetailed(input) {
  const base = assetImpact(input);
  const domains = base.mode === 'none'
    ? []
    : classifyChangedAssetDomains(base.paths, base.mode === 'incremental' ? base.packs : []);
  return { ...base, domains };
}
