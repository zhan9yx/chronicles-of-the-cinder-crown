import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

import { computeDropInPackSource, computeWearablePreviewDigest, packDelivery, WEARABLE_PREVIEW_ENTRY } from '../scripts/build/pack-delivery.mjs';
import { encodeCatalogIndex } from '../scripts/build/showcase-index.mjs';
import {
  checkDropInSource, observeRuntimeBuild, observeWearableBuild, validateDropInManifest, verifyAssetDropIn,
  verifyDropInArchive, verifyGodotHeroFit, verifyWorldPlacement,
} from '../scripts/engineering/lib/asset-dropin.mjs';
import { auditSemanticHistogram } from '../scripts/engineering/lib/semantic-coverage.mjs';
import { heroBundle } from '../scripts/export/export-hero-wardrobe.mjs';
import { writeGlb } from '../scripts/export/lib/glb-writer.mjs';
import { encodeCvox } from '../scripts/export/lib/voxel-pack-format.mjs';
import { buildHeroBody } from '../src/avatar/hero/HeroBody.js';
import { buildHeroOutfit } from '../src/avatar/hero/HeroOutfits.js';
import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';

const repo = fileURLToPath(new URL('../', import.meta.url));
const pack = { packId: 'pack_fixture_dropin', domain: 'flora', modulePath: './fixture/index.js', enabled: true };
const id = 'fixture_flora';
const sourceModule = 'src/content/packs/fixture/asset.js';
const otherModule = 'src/content/packs/fixture/other.js';
const storyModule = 'src/content/packs/fixture/story.js';
const storyId = 'fixture_narrative';
const nonphysicalRoutes = [
  { id: storyId, category: 'narrative', system: 'story_data', useKind: 'Data',
    route: 'ui://journal_view', routeTarget: 'journal_view', requiredCapability: 'journal_ui' },
  { id: 'c1_weather_fixture', category: 'weather_curtain', system: 'weather_fx', useKind: 'Effect',
    route: 'effect://weather_driver', routeTarget: 'weather_driver', requiredCapability: 'weather_driver' },
  { id: 'c1_settle_polity_fixture', category: 'narrative', system: 'polity_ui', useKind: 'UI',
    route: 'ui://world_map_view', routeTarget: 'world_map_view', requiredCapability: 'map_ui' },
];
const placementRules = 'godot/data/full_catalog_biome_rules.json';
const sha = (value) => createHash('sha256').update(value).digest('hex');

function put(root, rel, value) {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, typeof value === 'string' || ArrayBuffer.isView(value) ? value : JSON.stringify(value));
  return file;
}

function temp(t) {
  const root = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'asset-dropin-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

function row(sourceSha256, source = sourceModule) {
  return { id, packId: pack.packId, category: 'flora', sourceModule: source, sourceSha256 };
}

function manifest(entry) {
  return { version: 1, assignedIds: [entry.id], entries: [entry] };
}

test('NPC evidence must match the selected appearance and recipe, not a hat or wildlife roll', () => {
  for (const [category, original, field] of [['humanoid_body', 'creature', 'raceId'], ['appearance_component', 'garment', 'hairstyleId']]) {
    const entry = { ...row(sha('source')), category, worldPlacement: { seed: 5 } };
    assert.throws(() => validateDropInManifest(manifest({ ...entry, worldPlacement: { seed: 0 } })), /positive seed/);
    assert.throws(() => validateDropInManifest(manifest({ ...entry, worldPlacement: { raceId: id } })), /positive seed/);
    const paths = { glbPath: 'model.glb', metaPath: 'model.meta.json' };
    const identity = { field, [field]: id, recipeId: id, worldSeed: 5, npcId: 'dropin_' + id };
    const worldPlacement = { ok: true, selectedId: id, selectedPackId: pack.packId, selectedBaked: true,
      picker: 'resolve_npc_identity', identity, context: { seed: 5, preferBaked: true }, ...paths };
    const verify = () => verifyWorldPlacement(entry, { category: original }, { worldPlacement, ...paths });
    assert.equal(verify(), worldPlacement);
    identity.recipeId = 'other';
    assert.throws(verify, /appearance recipe/);
    identity.recipeId = id;
    worldPlacement.picker = original === 'garment' ? 'pick_npc_loadout' : 'pick_wildlife_and_monsters';
    assert.throws(verify, /exact baked ID/);
  }
});

test('a furnishing receipt needs an actual mounted exact-ID room placement with valid layout', () => {
  const entry = { ...row(sha('source')), category: 'furnishing', metrics: {} };
  assert.throws(() => validateDropInManifest(manifest(entry)), /dressingRequest/);
  entry.dressingRequest = { building_id: 'inn', building_stratum: 'Enterable', world_seed: 60, prefer_baked: true,
    room: { room_id: 'tavern', vertices: [{ x: 0, z: 0 }, { x: 5, z: 0 }, { x: 5, z: 3 }] } };
  validateDropInManifest(manifest(entry));
  const paths = { glbPath: 'model.glb', metaPath: 'model.meta.json' };
  const worldPlacement = { ok: true, selectedId: id, selectedPackId: pack.packId, selectedBaked: true,
    picker: 'pick_interior_dressing', context: { roomKit: 'inn', culture: 'universal', count: 2, seed: 7, preferBaked: true }, ...paths };
  const dressing = { ok: true, invariantsPassed: true, id, consumer: 'hydrate_standalone_room', buildingId: 'inn',
    roomId: 'tavern', placementId: 'slot_1', layoutDigest: sha('room'), surfaces: 1 };
  const verify = evidence => verifyWorldPlacement(entry, entry, { worldPlacement, dressing: evidence, ...paths });
  assert.equal(verify(dressing), worldPlacement);
  for (const bad of [{ id: 'other' }, { surfaces: 0 }, { invariantsPassed: false }, { roomId: 'other' }, { layoutDigest: '' }]) {
    assert.throws(() => verify({ ...dressing, ...bad }), /SeedPropDresser/);
  }
});

test('manifest locks the assigned set and ZIP preserves shipped bytes', async (t) => {
  const root = temp(t);
  const source = 'export const visible = true;\n';
  put(root, sourceModule, source);
  const spec = manifest(row(sha(source)));
  put(root, 'asset-dropin.json', spec);
  assert.throws(() => validateDropInManifest({ ...spec, assignedIds: ['different_id'] }), /IDs differ/);
  assert.throws(() => validateDropInManifest({ ...spec, entries: [...spec.entries, ...spec.entries] }), /Duplicate/);
  assert.throws(() => validateDropInManifest(manifest({ ...row(sha(source)), category: 'generic' })), /unregistered category/);
  assert.throws(() => validateDropInManifest(manifest({ ...row(sha(source)), worldPlacement: { seed: 0.1 } })), /invalid worldPlacement/);

  const entries = validateDropInManifest(spec);
  const archive = path.join(root, 'delivery.zip');
  execFileSync('zip', ['-q', archive, 'asset-dropin.json', sourceModule], { cwd: root });
  const hash = sha(readFileSync(archive));
  assert.deepEqual(await verifyDropInArchive(archive, hash, 'asset-dropin.json', entries), { sha256: hash, files: 2, ids: 1 });
  await assert.rejects(verifyDropInArchive(archive, '0'.repeat(64), 'asset-dropin.json', entries), /ZIP SHA-256 differs/);

  const extra = 'src/content/packs/fixture/extra.js';
  put(root, extra, source);
  execFileSync('zip', ['-q', archive, extra], { cwd: root });
  await assert.rejects(verifyDropInArchive(archive, sha(readFileSync(archive)), 'asset-dropin.json', entries), /Unassigned pack source/);
});

test('a changed standalone flora module that is not imported is unreachable', (t) => {
  const root = temp(t);
  put(root, 'src/content/packs/fixture/index.js', `export const pack = {entries:[{id:'${id}', category:'flora'}]};`);
  const source = 'export function build() {}';
  put(root, sourceModule, source);
  assert.throws(() => checkDropInSource(root, row(sha(source)), pack), /Module is unreachable/);
});

test('real lazy descriptor executes its nominated source and produces exportable geometry', async () => {
  const rec = packSources().find((record) => record.packId === 'pack_c12_quest_bespoke_props');
  const runtimePack = await readDescriptor(rec);
  const target = runtimePack.entries.find((entry) => entry.id === 'qst_splitjaw_overturned_cart');
  const actual = path.join(repo, 'src/content/packs/furnishings/at4_09_splitjaw_overturned_cart.js');
  const decoy = path.join(repo, 'src/content/packs/quests_factions/quest_bespoke_props/bespoke.js');
  const report = await observeRuntimeBuild(target, actual);
  assert.ok(report.occupied > 0);
  assert.ok(report.lods[0].vertices > 0);
  await assert.rejects(observeRuntimeBuild(target, decoy), /did not execute a function/);
});

test('gallery uses the exact supplied body-cage garment and checks clearance in four poses', () => {
  const crown = buildHeroOutfit('lion', buildHeroBody()).find((piece) => piece.mountSlot === 'crown');
  let disposals = 0;
  const entry = {
    id: crown.id,
    category: 'garment',
    buildVisual({ mode }) {
      assert.equal(mode, 'wearable');
      return { ...crown, dispose() { disposals += 1; } };
    },
  };
  const fitted = observeWearableBuild(entry, pack.packId, { wearable: crown });
  assert.equal(fitted.consumer, 'HeroModel');
  assert.equal(fitted.hostEars, 'human');
  assert.deepEqual(fitted.mountSlots, ['crown']);
  assert.ok(fitted.fittedMesh.vertices > 0);
  assert.deepEqual(Object.keys(fitted.poseClearance), ['neutral', 'raise', 'step', 'stride']);
  assert.equal(disposals, 1);
  assert.throws(() => observeWearableBuild({ ...entry, id: 'another_crown' }, pack.packId), { code: 'WEARABLE_ID_MISMATCH' });
  assert.throws(() => observeWearableBuild(entry, pack.packId, { wearable: { ...crown, name: 'Different' } }),
    /differs from the garment submitted for Pass/);

  const horn = { ...crown, hostSlot: 'face_accessory', mountSlot: 'horn.L' };
  assert.throws(() => observeWearableBuild({ ...entry, buildVisual: () => horn }, pack.packId), /missing head.horn.L/);

  const hood = buildHeroOutfit('ranger', buildHeroBody({ ears: 'feline' })).find((piece) => piece.mountSlot === 'hat');
  const fittedHood = observeWearableBuild({ ...entry, id: hood.id, buildVisual: () => hood }, pack.packId,
    { ears: 'feline', wearable: hood });
  assert.equal(fittedHood.hostEars, 'feline');
});

test('gallery static legacy fallback and miner helm preview adapter cannot certify the source garment', async () => {
  assert.throws(() => observeWearableBuild({
    id: 'fixture_legacy_hat', category: 'garment', garmentMeta: { slot: 'headwear_hat' }, buildVisual: () => ({}),
  }, pack.packId), /static legacy garment.*static_legacy_garment/);
  const minerPack = 'pack_c3_culture_commonwealth_copperanvil';
  const desc = await readDescriptor(packSources().find((record) => record.packId === minerPack));
  const helm = desc.entries.find((entry) => entry.id === 'c3_ca_garment_miner_lantern_brass_helm');
  assert.throws(() => observeWearableBuild(helm, minerPack), /relied on a preview-only adapter/);
});

test('native single-garment receipt binds the selected body, descriptor, occupancy and pose reference', (t) => {
  const root = temp(t);
  const body = buildHeroBody();
  const wearable = buildHeroOutfit('lion', body).find((piece) => piece.mountSlot === 'crown');
  const spec = { id: wearable.id, wearable };
  const runtime = observeWearableBuild({ id: wearable.id, buildVisual: () => wearable }, pack.packId, spec);
  const bundle = heroBundle(spec.id, body, [wearable]);
  const target = `assets/hero_wardrobe/${spec.id}.json`;
  const bundlePath = put(root, target, bundle);
  const heroFit = { ok: true, id: spec.id, bundleSha256: sha(readFileSync(bundlePath)),
    occupancyHash: runtime.occupancyHash, cellCount: runtime.cellCount, hostEars: 'human', poseCount: 4 };
  assert.equal(verifyGodotHeroFit(root, spec, { heroFit }, runtime), heroFit);
  assert.throws(() => verifyGodotHeroFit(root, spec, {}, runtime), /did not mount and fit/);
  assert.throws(() => verifyGodotHeroFit(root, spec, { heroFit: { ...heroFit, poseCount: 3 } }, runtime), /did not mount and fit/);
  const wrongBody = { ...bundle, fitInput: { ...bundle.fitInput, body: body.voxels.slice(1) } };
  put(root, target, wrongBody);
  assert.throws(() => verifyGodotHeroFit(root, spec, { heroFit }, runtime), /receipt is stale/);
  heroFit.bundleSha256 = sha(readFileSync(bundlePath));
  assert.throws(() => verifyGodotHeroFit(root, spec, { heroFit }, runtime), /sidecar body or single garment differs/);
  put(root, target, { ...bundle, fitReference: { ...bundle.fitReference, cellCount: 1 } });
  heroFit.bundleSha256 = sha(readFileSync(bundlePath));
  assert.throws(() => verifyGodotHeroFit(root, spec, { heroFit }, runtime), /sidecar reference differs/);
});

const godotScripts = [
  'tests/headless_asset_dropin.gd',
  'scripts/seed_catalog_spawner_registry.gd',
  'scripts/seed_asset_hydrator.gd',
  'scripts/content_resolver.gd',
];

function makeFixtureGodotReceipt(root, manifestFile, source) {
  const semantic = auditSemanticHistogram([{ material: 'stone', voxelCount: 1 }], { entryId: id });
  put(root, 'docs/architecture_research/semantic_material_table.json',
    readFileSync(path.join(repo, 'docs/architecture_research/semantic_material_table.json')));
  const positions = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  const glb = writeGlb({ name: id, buffers: [{ positions, indices: new Uint16Array([0, 1, 2]), materialKey: 'stone' }] });
  const vox = encodeCvox({ dimX: 1, dimY: 1, dimZ: 1, voxelSizeMeters: 0.05,
    palette: [{ r: 128, g: 128, b: 128, flags: 0, semanticMaterialId: 2 }], cells: new Uint32Array([1]) });
  const registry = put(root, 'godot/data/full_catalog_registry.json', { entries: [
    { id, category: 'flora', packId: pack.packId },
    ...nonphysicalRoutes.map((fixture) => ({ id: fixture.id, category: fixture.category, packId: pack.packId })),
  ] });
  const rules = readFileSync(path.join(repo, placementRules));
  put(root, placementRules, rules);
  const glbSha256 = sha(glb);
  const cvoxSha256 = sha(vox);
  const meta = {
    entryId: id, category: 'flora', packId: pack.packId, packSourceDigest: source.digest,
    sourceDigest: source.files.get('src/content/packs/fixture/index.js'), glbSha256, cvoxSha256,
    voxelSizeMeters: 0.05, gridDimensions: [1, 1, 1], exportedLod: 0, strippedStaticWaterVoxels: 0,
    semanticCoverage: semantic,
  };
  const prefix = `assets/catalog/${id}`;
  put(root, `godot/${prefix}.glb`, glb);
  put(root, `godot/${prefix}.cvox`, vox);
  const metaFile = put(root, `godot/${prefix}.meta.json`, meta);
  const scriptSha256 = Object.fromEntries(godotScripts.map((p) => {
    const bytes = readFileSync(path.join(repo, 'godot', p));
    put(root, `godot/${p}`, bytes);
    return [p, sha(bytes)];
  }));
  return put(root, 'godot-receipt.json', {
    version: 1, headless: true, sourceMode: 'full_registry', manifestSha256: sha(readFileSync(manifestFile)),
    registrySha256: sha(readFileSync(registry)), catalogManifestSha256: '', m1ManifestSha256: '',
    placementRulesSha256: sha(rules), scriptSha256,
    entries: [{ id, packId: pack.packId, ok: true, mode: 'mesh', resolvedId: id, hydratedFrom: 'catalog',
      fallback: false, meshSurfaceCount: 1, glbPath: `res://${prefix}.glb`, metaPath: `res://${prefix}.meta.json`,
      cvoxPath: `res://${prefix}.cvox`, glbSha256, metaSha256: sha(readFileSync(metaFile)), cvoxSha256,
      worldPlacement: { ok: true, picker: 'pick_biome_nature', selectedId: id, selectedPackId: pack.packId, selectedBaked: true,
        glbPath: `res://${prefix}.glb`, metaPath: `res://${prefix}.meta.json`,
        context: { biome: 'urban_capital', elevationM: 24, slopeDeg: 8, nearWater: false, count: 3, seed: 42, preferBaked: true },
      },
    }],
  });
}

test('built showcase, live descriptor, strict bake and Godot contract correlate by hash', async (t) => {
  const root = temp(t);
  put(root, 'package.json', { type: 'module' });
  put(root, 'src/content/packs/manifest.json', { schemaVersion: 1, contractVersion: 1, packs: [pack] });
  put(root, 'asset-viewer.html', '<html><head></head><body><script type="module" src="/src/viewer.js"></script></body></html>');
  put(root, 'src/viewer.js', `
    globalThis.loadFixturePack = () => import('./content/packs/fixture/index.js');
    globalThis.loadFixtureWearablePreview = () => import('./avatar/WearablePreview.js');
  `);
  put(root, WEARABLE_PREVIEW_ENTRY, "export { host } from './host.js'; export const active = true;");
  put(root, 'src/avatar/host.js', 'export const host = "human";');
  const body = `export function build({inspectGrid} = {}) {
    inspectGrid?.({cells: [0x01808080]});
    return {object3D:{buffers:[{positions:new Float32Array(9)}]},dispose(){}};
  }`;
  put(root, sourceModule, body);
  put(root, otherModule, 'export function other() { return "irrelevant"; }');
  const nonphysicalEntries = nonphysicalRoutes.map(({ id, category }) => ({ id, category, data: { displayName: id } }));
  const story = `export const routeEntries = ${JSON.stringify(nonphysicalEntries)};`;
  put(root, storyModule, story);
  put(root, 'src/content/packs/fixture/index.js', `import { build } from './asset.js';
    import { other } from './other.js';
    import { routeEntries } from './story.js';
    export const pack = {packId: '${pack.packId}', domain: '${pack.domain}', entries:[
      {id:'${id}', category:'flora', buildVisual:build, createInstance:other}, ...routeEntries ]};`);
  const index = encodeCatalogIndex([{ ...pack, entries: [
    { id, category: 'flora', hasBuildVisual: true, tier: 2 },
    ...nonphysicalEntries,
  ] }]);
  const htmlTag = `<meta name="cc-catalog-index" content="./assets/showcase-catalog-index-${index.hash}.json" /><meta name="cc-catalog-hash" content="${index.hash}" />`;
  const buildDir = path.join(root, 'dist');
  await build({ root, configFile: false, logLevel: 'silent', base: './', build: { outDir: buildDir,
    rollupOptions: { input: path.join(root, 'asset-viewer.html') } }, plugins: [
    packDelivery('asset-viewer.html'), {
      name: 'fixture-index', enforce: 'post', generateBundle(_, bundle) {
        const html = bundle['asset-viewer.html'];
        html.source = html.source.replace('</head>', `${htmlTag}</head>`);
        this.emitFile({ type: 'asset', fileName: `assets/showcase-catalog-index-${index.hash}.json`, source: index.json });
      },
    },
  ] });
  const built = JSON.parse(readFileSync(path.join(buildDir, 'asset-delivery.v1.json')));
  const [wearableChunk] = built.wearablePreview.chunks;
  assert.ok(built.chunks[wearableChunk].modules.includes(WEARABLE_PREVIEW_ENTRY));
  assert.equal(built.wearablePreview.sourceDigest, computeWearablePreviewDigest(root));
  put(root, 'src/avatar/host.js', 'export const host = "feline";');
  assert.notEqual(built.wearablePreview.sourceDigest, computeWearablePreviewDigest(root));
  const physicalRow = {
    ...row(sha(body)), worldPlacement: { seed: 42 }, metrics: { grid: [1, 1, 1], voxelSizeMeters: 0.05, voxelCount: 1, visibleBaseColors: 1,
      materials: [{ material: 'stone', voxelCount: 1 }], lods: Array.from({ length: 3 }, () => ({ vertices: 3, drawCalls: 1 })) },
  };
  const manifestPath = put(root, 'asset-dropin.json', manifest(physicalRow));
  const godotReceipt = makeFixtureGodotReceipt(root, manifestPath, computeDropInPackSource(root, pack));
  const request = { root, manifestPath, buildDir, godotReceipt };
  const report = await verifyAssetDropIn(request);
  assert.equal(report.ok, true, JSON.stringify(report.errors));
  assert.equal(report.entries[0].exported.voxelCount, 1);
  assert.equal(report.entries[0].worldPlacement.selectedId, id);

  const receipt = JSON.parse(readFileSync(godotReceipt));
  const [mesh] = receipt.entries;
  for (const placement of [undefined, { ...mesh.worldPlacement, selectedId: 'different_plant' },
    { ...mesh.worldPlacement, context: { ...mesh.worldPlacement.context, seed: 43 } },
    { ...mesh.worldPlacement, glbPath: 'res://assets/catalog/other.glb' }]) {
    put(root, 'godot-receipt.json', { ...receipt, entries: [{ ...mesh, worldPlacement: placement }] });
    const miss = await verifyAssetDropIn(request);
    assert.equal(miss.ok, false);
    assert.equal(miss.errors[0].stage, 'worldPlacement');
  }
  put(root, 'godot-receipt.json', receipt);
  const rulesBytes = readFileSync(path.join(root, placementRules));
  put(root, placementRules, '{}');
  await assert.rejects(verifyAssetDropIn(request), /placement rules changed/);
  put(root, placementRules, rulesBytes);

  const virtualRows = nonphysicalRoutes.map(({ id, category, system }) => ({
    ...row(sha(story), storyModule), id, category, nonphysicalSystem: system,
  }));
  const virtualResults = nonphysicalRoutes.map(({ id, category: _category, ...route }) => ({
    id, packId: pack.packId, ok: true, mode: 'nonphysical', resolvedId: id, resolvedPackId: pack.packId, ...route,
  }));
  const storyManifest = put(root, 'story-dropin.json', { version: 1, assignedIds: virtualRows.map((r) => r.id), entries: virtualRows });
  const storyGodotReceipt = put(root, 'story-godot.json', { ...receipt, entries: virtualResults, manifestSha256: sha(readFileSync(storyManifest)) });
  const virtualRequest = { ...request, manifestPath: storyManifest, godotReceipt: storyGodotReceipt };
  const nonphysical = await verifyAssetDropIn(virtualRequest);
  assert.equal(nonphysical.ok, true, JSON.stringify(nonphysical.errors));
  assert.deepEqual(nonphysical.entries.map((entry) => entry.runtime.useKind), ['Data', 'Effect', 'UI']);
  assert.ok(nonphysical.entries.every((entry) => entry.runtime.mesh === 'not_applicable' && entry.worldPlacement === null));
  const [storyRow] = virtualRows;
  const [storyResult] = virtualResults;
  put(root, 'story-dropin.json', manifest({ ...storyRow, nonphysicalSystem: undefined }));
  put(root, 'story-godot.json', { ...receipt, entries: [storyResult], manifestSha256: sha(readFileSync(storyManifest)) });
  const implicit = await verifyAssetDropIn(virtualRequest);
  assert.match(implicit.errors[0]?.message ?? '', /Runtime route differs/);
  put(root, 'story-dropin.json', manifest({ ...storyRow, nonphysicalSystem: 'unsupported_slot' }));
  put(root, 'story-godot.json', { ...receipt, entries: [storyResult], manifestSha256: sha(readFileSync(storyManifest)) });
  const unsupported = await verifyAssetDropIn(virtualRequest);
  assert.match(unsupported.errors[0]?.message ?? '', /Unsupported nonphysical catalog slot/);

  const decoyManifest = put(root, 'decoy-dropin.json', manifest(row(sha(readFileSync(path.join(root, otherModule))), otherModule)));
  const decoyGodotReceipt = put(root, 'decoy-godot.json', { ...receipt, manifestSha256: sha(readFileSync(decoyManifest)) });
  const decoy = await verifyAssetDropIn({ ...request, manifestPath: decoyManifest, godotReceipt: decoyGodotReceipt });
  assert.equal(decoy.ok, false);
  assert.match(decoy.errors[0].message, /did not execute a function/);

  const chunkPath = path.join(buildDir, report.entries[0].showcase.moduleChunk);
  const originalChunk = readFileSync(chunkPath);
  writeFileSync(chunkPath, `${originalChunk}\n/* stale */`);
  const tampered = await verifyAssetDropIn(request);
  assert.equal(tampered.ok, false);
  assert.match(tampered.errors[0].message, /chunk digest differs/);
  writeFileSync(chunkPath, originalChunk);

  const currentSource = `${body}\n// New pack bytes after build`;
  put(root, sourceModule, currentSource);
  put(root, 'asset-dropin.json', manifest(row(sha(currentSource))));
  put(root, 'godot-receipt.json', { ...receipt, manifestSha256: sha(readFileSync(manifestPath)) });
  const stale = await verifyAssetDropIn(request);
  assert.equal(stale.ok, false);
  assert.match(stale.errors[0].message, /build is stale/);
});
