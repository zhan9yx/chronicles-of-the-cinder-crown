import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createReadStream, readFileSync, realpathSync, statSync } from 'node:fs';
import { Session } from 'node:inspector';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import {
  ASSET_DELIVERY_RECEIPT, computeDropInPackSource, computeWearablePreviewDigest, WEARABLE_PREVIEW_ENTRY,
} from '../../build/pack-delivery.mjs';
import { inspectGlb } from '../../export/lib/glb-writer.mjs';
import { resolve_use, SYSTEM_ROUTE_TABLE } from '../../export/lib/preview-routes.mjs';
import { decodeCvox } from '../../export/lib/voxel-pack-format.mjs';
import { resolveCanonicalSlotInfo } from '../../export/lib/wardrobe-catalog.mjs';
import { buildWearablePreview } from '../../../src/avatar/WearablePreview.js';
import { buildHeroBody } from '../../../src/avatar/hero/HeroBody.js';
import { auditHeroPose, occupancyHash } from '../../../src/avatar/hero/HeroFit.js';
import { heroPose, HERO_POSES } from '../../../src/avatar/hero/HeroPose.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { packSources } from '../../../src/core/asset_runtime/PackSources.js';
import { inspectWearableDescriptor } from '../../../src/core/creature_motion/BodyBindings.js';
import { decodeCatalogIndex } from '../../../src/dev/showcase/CatalogIndexClient.js';
import standards from '../../../data/asset_standards/registry.v1.json' with { type: 'json' };
import policy from '../../../data/asset_standards/pass_and_dropin.v1.json' with { type: 'json' };
import races from '../../../data/characters/race_appearance_profiles.json' with { type: 'json' };
import slots from '../../../data/characters/slot_mapping.json' with { type: 'json' };
import { loadAssetCatalog } from './asset-catalog.mjs';
import { auditSemanticHistogram } from './semantic-coverage.mjs';

const HASH = /^[a-f0-9]{64}$/;
const ID = /^[a-z0-9][a-z0-9_.-]*$/;
const MANIFEST_PATH = 'src/content/packs/manifest.json';
const SEMANTIC_TABLE = 'docs/architecture_research/semantic_material_table.json';
const REGISTRY_PATH = 'data/full_catalog_registry.json';
const CATALOG_MANIFEST = 'assets/catalog/catalog_manifest.json';
const PLACEMENT_RULES = 'data/full_catalog_biome_rules.json';
const M1_MANIFEST = 'assets/m1_samples/manifest.json';
const GODOT_DEPENDENCIES = [
  'tests/headless_asset_dropin.gd',
  'scripts/seed_catalog_spawner_registry.gd',
  'scripts/seed_asset_hydrator.gd',
  'scripts/content_resolver.gd',
];
const GODOT_HERO_DEPENDENCIES = ['scripts/hero_wardrobe.gd', 'scripts/wearable_fitter.gd'];
const APPEARANCE = new Map([['humanoid_body', 'races_classes'], ['appearance_component', 'hair']]);
const NPC_INPUTS = ['body_profiles', 'cultural_wardrobes', 'palette_sets', 'rig_profiles', 'steppe_outfits'];
const DRESSER_INPUTS = ['scripts/seed_prop_dresser.gd', 'data/prop_surface_index.json', 'data/prop_placement_rules.json'];
const PICKER_INPUTS = {
  pick_building_for_lot: ['district', 'culture', 'footprintXZ'],
  pick_interior_dressing: ['roomKit', 'culture', 'count'],
  pick_biome_nature: ['biome', 'elevationM', 'slopeDeg', 'nearWater', 'count'],
  pick_wildlife_and_monsters: ['biome', 'timeOfDay', 'dangerTier', 'count'],
  pick_npc_loadout: ['raceId', 'culture', 'role'],
  pick_harbor_vessels: ['dockSize', 'culture', 'count'],
  resolve_npc_identity: [],
};
const PLACEMENT_INPUTS = new Set(['seed', ...Object.values(PICKER_INPUTS).flat()]);

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

function requireCheck(condition, message) {
  if (!condition) throw new Error(message);
}

function cleanRel(value) {
  requireCheck(typeof value === 'string' && /^[a-zA-Z0-9_./-]+$/.test(value) &&
    value.split('/').every((part) => part !== '.' && part !== '..' && part !== ''), `Unsafe relative path ${value}`);
  return value;
}

function fileIn(root, rel) {
  const base = realpathSync(root);
  const abs = path.join(base, cleanRel(rel));
  requireCheck(realpathSync(abs) === abs && statSync(abs).isFile(), `Not an exact regular file: ${rel}`);
  return abs;
}

const readIn = (root, rel) => readFileSync(fileIn(root, rel));
const jsonIn = (root, rel) => JSON.parse(readIn(root, rel));

function optionalFileHash(root, rel) {
  return statSync(path.join(root, rel), { throwIfNoEntry: false })?.isFile() ? sha256(readIn(root, rel)) : '';
}

function indexUnique(rows, key, context) {
  requireCheck(Array.isArray(rows), `${context} must be an array`);
  const index = new Map();
  for (const row of rows) {
    const id = key(row);
    requireCheck(typeof id === 'string' && ID.test(id), `Invalid ${context} ID ${id}`);
    requireCheck(!index.has(id), `Duplicate ${context} ID ${id}`);
    index.set(id, row);
  }
  return index;
}

function equalIds(expected, actual, context) {
  const missing = [...expected.keys()].filter((id) => !actual.has(id));
  const extra = [...actual.keys()].filter((id) => !expected.has(id));
  requireCheck(missing.length === 0 && extra.length === 0,
    `${context} IDs differ (missing: ${missing.join(', ') || '-'}, extra: ${extra.join(', ') || '-'})`);
}

function validPlacementInput(key, value) {
  switch (key) {
    case 'seed': return Number.isSafeInteger(value);
    case 'count': return Number.isSafeInteger(value) && value > 0;
    case 'dangerTier': return Number.isInteger(value) && value >= 0 && value <= 5;
    case 'footprintXZ': return Array.isArray(value) && value.length === 2 && value.every((n) => Number.isFinite(n) && n >= 1);
    case 'nearWater': return typeof value === 'boolean';
    case 'elevationM':
    case 'slopeDeg': return Number.isFinite(value);
    default: return typeof value === 'string' && ID.test(value);
  }
}

export function validateDropInManifest(manifest) {
  requireCheck(manifest?.version === 1, 'Drop-in manifest version must be 1');
  const assigned = indexUnique(manifest.assignedIds, (id) => id, 'assigned');
  const entries = indexUnique(manifest.entries, (row) => row?.id, 'manifest');
  requireCheck(assigned.size > 0, 'Assigned ID list is empty');
  equalIds(assigned, entries, 'Manifest and assigned');

  for (const entry of entries.values()) {
    requireCheck(typeof entry.packId === 'string' && ID.test(entry.packId), `${entry.id}: invalid packId`);
    requireCheck(Object.hasOwn(standards.categories, entry.category), `${entry.id}: unregistered category ${entry.category}`);
    requireCheck(cleanRel(entry.sourceModule).startsWith('src/content/packs/') && /\.m?js$/.test(entry.sourceModule),
      `${entry.id}: sourceModule must point to a pack JS module`);
    requireCheck(typeof entry.sourceSha256 === 'string' && HASH.test(entry.sourceSha256), `${entry.id}: sourceSha256 is required`);
    if (entry.zipSource !== undefined) cleanRel(entry.zipSource);
    if (entry.nonphysicalSystem !== undefined) {
      requireCheck(typeof entry.nonphysicalSystem === 'string' && ID.test(entry.nonphysicalSystem), `${entry.id}: invalid nonphysicalSystem`);
    }
    if (entry.ears !== undefined) {
      requireCheck(['human', 'feline'].includes(entry.ears), `${entry.id}: invalid hero ear profile`);
    }
    if (entry.wearable !== undefined) {
      requireCheck(entry.category === 'garment' && !entry.nonphysicalSystem && entry.wearable?.id === entry.id,
        `${entry.id}: wearable input must identify the physical garment`);
    }
    if (entry.worldPlacement !== undefined) {
      requireCheck(!entry.nonphysicalSystem && entry.worldPlacement && typeof entry.worldPlacement === 'object' &&
        !Array.isArray(entry.worldPlacement) && Object.entries(entry.worldPlacement).every(([key, value]) =>
          PLACEMENT_INPUTS.has(key) && validPlacementInput(key, value)), `${entry.id}: invalid worldPlacement inputs`);
    }
    if (APPEARANCE.has(entry.category) && entry.worldPlacement !== undefined) {
      requireCheck(Object.keys(entry.worldPlacement).every(k => k === 'seed' && entry.worldPlacement.seed > 0),
        'NPC appearance takes only a positive seed, no forced appearance');
    }
    if (entry.dressingRequest !== undefined || (entry.category === 'furnishing' && entry.metrics && !entry.nonphysicalSystem)) {
      const req = entry.dressingRequest;
      requireCheck(!entry.nonphysicalSystem && policy.consumers[entry.category] === 'pick_interior_dressing' &&
        req?.prefer_baked === true && Number.isSafeInteger(req.world_seed) && req.building_stratum === 'Enterable' &&
        typeof req.building_id === 'string' && req.building_id && typeof req.room?.room_id === 'string' &&
        req.room.room_id && Array.isArray(req.room.vertices) && req.room.vertices.length >= 3,
      entry.id + ': required dressingRequest must identify a real enterable room with baked assets');
    }
  }
  return entries;
}

function unzip(zipPath, args, encoding) {
  const proc = spawnSync('unzip', [...args, zipPath], { encoding, maxBuffer: 32 * 1024 * 1024, timeout: 120_000 });
  requireCheck(proc.status === 0, `ZIP integrity or listing failed: ${proc.error?.message ?? String(proc.stderr).trim()}`);
  return proc.stdout;
}

function readMember(zipPath, members, member) {
  requireCheck(members.has(cleanRel(member)), `ZIP member missing: ${member}`);
  const proc = spawnSync('unzip', ['-p', zipPath, member], { maxBuffer: 32 * 1024 * 1024, timeout: 120_000 });
  requireCheck(proc.status === 0 && proc.stdout.length > 0, `Cannot read ZIP member ${member}`);
  return proc.stdout;
}

/** Test CRCs, member names, and wave identity without extracting executable files. */
export async function verifyDropInArchive(zipPath, zipSha256, zipManifest, entries) {
  requireCheck(typeof zipSha256 === 'string' && HASH.test(zipSha256), 'ZIP requires its externally supplied --zip-sha256');
  const archive = path.resolve(zipPath);
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(archive)) hash.update(chunk);
  requireCheck(hash.digest('hex') === zipSha256, 'ZIP SHA-256 differs from the supplied digest');
  const names = unzip(archive, ['-Z', '-1'], 'utf8').trimEnd().split('\n');
  const members = new Set();
  const folded = new Map();
  const dirs = new Set();
  for (const name of names) {
    const isDir = name.endsWith('/');
    const rel = isDir ? name.slice(0, -1) : name;
    requireCheck(!/[\\:\x00-\x1f\x7f]/.test(rel) && rel.split('/').every((part) => part && part !== '.' && part !== '..'),
      `Unsafe ZIP member path: ${JSON.stringify(name)}`);
    const key = rel.normalize('NFC').toLowerCase();
    requireCheck(!folded.has(key), `ZIP duplicate or case collision: ${name}`);
    folded.set(key, rel);
    (isDir ? dirs : members).add(rel);
  }
  const parents = new Map();
  for (const rel of [...members, ...dirs]) {
    for (let parent = path.posix.dirname(rel); parent !== '.'; parent = path.posix.dirname(parent)) {
      const key = parent.normalize('NFC').toLowerCase();
      const actual = folded.get(key);
      requireCheck(actual === undefined || (actual === parent && dirs.has(actual)), `ZIP path collision at ${parent}`);
      requireCheck(!parents.has(key) || parents.get(key) === parent, `ZIP directory case collision at ${parent}`);
      parents.set(key, parent);
    }
  }
  unzip(archive, ['-tqq']);
  const manifestInZip = JSON.parse(readMember(archive, members, zipManifest));
  const rows = indexUnique(manifestInZip.entries ?? manifestInZip.items ?? manifestInZip.exemplars, (row) => row?.id, 'ZIP manifest');
  equalIds(entries, rows, 'ZIP manifest and assigned');
  for (const entry of entries.values()) {
    const zipRow = rows.get(entry.id);
    const source = entry.zipSource ?? entry.sourceModule;
    const listedPath = zipRow.zipSource ?? zipRow.sourceModule ?? zipRow.modulePath ?? zipRow.file;
    requireCheck(listedPath === source || listedPath === entry.sourceModule, `${entry.id}: ZIP manifest source path differs`);
    requireCheck(sha256(readMember(archive, members, source)) === entry.sourceSha256, `${entry.id}: ZIP source digest differs from manifest`);
  }
  const assignedSources = new Set([...entries.values()].map((entry) => entry.zipSource ?? entry.sourceModule));
  for (const member of members) {
    requireCheck(!member.startsWith('src/content/packs/') || !/\.m?js$/.test(member) || assignedSources.has(member),
      `Unassigned pack source in ZIP: ${member}`);
  }
  return { sha256: zipSha256, files: members.size, ids: rows.size };
}

function runtimeCategory(entry) {
  const id = entry.id ?? entry.entryId;
  const legacy = Object.hasOwn(standards.legacyMappings, id) ? standards.legacyMappings[id] : null;
  if (legacy?.migratedFrom === entry.category) return legacy.category;
  if (entry.packId === 'pack_c2_races_classes_builds' && races.raceOrder.includes(id)) return 'humanoid_body';
  if (slots.hairVsHeadwearPolicy.misfiledWave8bHairIds.includes(id)) return 'appearance_component';
  return entry.category;
}

export function checkDropInSource(root, row, record, cache) {
  requireCheck(record?.packId === row.packId && record.enabled !== false, `Pack missing or disabled: ${row.packId}`);
  const sourcePath = fileIn(root, row.sourceModule);
  const packSource = computeDropInPackSource(root, record, cache);
  requireCheck(packSource.files.has(row.sourceModule), `Module is unreachable from ${record.modulePath}: ${row.sourceModule}`);
  requireCheck(packSource.files.get(row.sourceModule) === row.sourceSha256, `Landed source SHA-256 differs: ${row.sourceModule}`);
  return { sourcePath, packSource };
}

function measureVisual(handle, matches = () => true) {
  const stats = { vertices: 0, drawCalls: 0 };
  const pending = [handle?.object3D ?? handle?.root ?? handle?.group ?? handle];
  while (pending.length > 0) {
    const object = pending.pop();
    if (!object || object.visible === false) continue;
    const positions = object.geometry?.attributes?.position;
    if (positions?.count > 0 && matches(object) && object.material?.visible !== false) {
      stats.vertices += positions.count;
      stats.drawCalls += Array.isArray(object.material) ? object.geometry.groups?.length ?? 0 : 1;
    } else if (object.children?.length > 0) {
      pending.push(...object.children);
    } else if (Array.isArray(object.buffers) && matches(object)) {
      for (const buffer of object.buffers) {
        if (!buffer.positions?.length) continue;
        stats.vertices += buffer.positions.length / 3;
        stats.drawCalls += 1;
      }
    }
  }
  return stats;
}

export async function observeRuntimeBuild(entry, sourcePath, metrics, appearance = {}) {
  const session = new Session();
  session.connect();
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    session.post(method, params, (error, value) => error ? reject(error) : resolve(value));
  });
  let handle;
  let occupied = 0;
  const inspected = new WeakSet();
  const lods = [];
  try {
    await send('Profiler.enable');
    await send('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
    handle = entry.buildVisual({ ...appearance, lodLevel: 0, inspectGrid(grid) {
      if (inspected.has(grid)) return;
      inspected.add(grid);
      for (const cell of grid.cells) if (cell !== 0) occupied += 1;
    } });
    const coverage = await send('Profiler.takePreciseCoverage');
    const source = coverage.result.find((script) => script.url.startsWith('file:') && fileURLToPath(script.url) === sourcePath);
    const executed = source?.functions.some(({ ranges, functionName }) => ranges[0]?.count > 0 &&
      (functionName !== '' || ranges[0].startOffset > 0));
    requireCheck(executed, `Live buildVisual did not execute a function from ${sourcePath}`);
    lods.push(measureVisual(handle));
    requireCheck(handle && occupied > 0 && lods[0].vertices > 0 && lods[0].drawCalls > 0,
      'Live buildVisual did not produce visible geometry and inspected voxels');
  } finally {
    try { handle?.dispose?.(); } finally { session.disconnect(); }
  }
  if (metrics) {
    for (const lodLevel of [1, 2]) {
      const lod = entry.buildVisual({ ...appearance, lodLevel });
      try { lods.push(measureVisual(lod)); } finally { lod?.dispose?.(); }
    }
    requireCheck(lods.every(({ vertices, drawCalls }, i) => vertices > 0 && drawCalls > 0 &&
      vertices === metrics.lods?.[i]?.vertices && drawCalls === metrics.lods?.[i]?.drawCalls),
    'Manifest LOD vertex or draw counts differ from the live renderables');
  }
  return { occupied, lods };
}

function observeHeroFit(model, entryId) {
  requireCheck(model.fitted.report.passed && model.garments.length === 1 && model.garments[0].id === entryId,
    'Hero fitter did not equip the selected garment');
  return Object.fromEntries(HERO_POSES.map((pose) => {
    const clearance = auditHeroPose(model.fitted, model.pose(pose), { sampleLimit: 0 });
    requireCheck(clearance.passed && clearance.maxPenetrationM <= 1e-9, `Garment clearance failed in hero pose ${pose}`);
    return [pose, { maxPenetrationM: clearance.maxPenetrationM, clothClearanceM: clearance.clothClearanceM }];
  }));
}

/** Exercise the same try-on entrypoint used by the gallery and identify the source it consumes. */
export function observeWearableBuild(entry, packId, row = {}) {
  let descriptor;
  const target = {
    ...entry,
    buildVisual(context) {
      requireCheck(context.mode === 'wearable', 'Gallery did not request the wearable descriptor');
      descriptor = entry.buildVisual(context);
      return descriptor;
    },
  };
  const preview = buildWearablePreview({ entry: target, packId }, { lodLevel: 0, ears: row.ears });
  const handle = preview.handle;
  try {
    requireCheck(descriptor?.rigSchema === 'voxel_v3_wearable',
      `Wearable buildVisual returned a static legacy garment or relied on a preview-only adapter (${preview.reason ?? 'missing rigSchema'})`);
    requireCheck(preview.wearableGap === false && !preview.reason && handle?.assetId === entry.id,
      `Try-on failed for the selected ID: ${preview.reason ?? 'wrong preview handle'}`);
    const sourceIds = [descriptor.id, descriptor.itemId, descriptor.garmentMeta?.id].filter((id) => id !== undefined);
    requireCheck(sourceIds.length > 0 && sourceIds.every((id) => id === entry.id), 'Wearable descriptor ID differs from catalog entry');

    const model = handle.heroModel;
    const hostEars = model && (model.body.raceTraits.includes('feline_ears') ? 'feline' : 'human');
    const declaredSlot = resolveCanonicalSlotInfo(entry, slots);
    const garment = model?.garments[0];
    const heroMountSlots = garment?.mountSlot === 'footwear' ? ['foot.L', 'foot.R'] : [garment?.mountSlot];
    const slot = resolveCanonicalSlotInfo(model
      ? { ...garment, hostSlot: garment?.hostSlot ?? declaredSlot.hostSlot, mountSlots: heroMountSlots }
      : { ...descriptor, id: entry.id }, slots);
    const hostSlot = slot.isMisfiledHair ? 'hair' : slot.hostSlot;
    const allowedMountSlots = slots.hostSlotMappings[hostSlot]?.allowedMountSlots;
    requireCheck(slot.hostSlotValid && slot.mountSlots.length > 0 && slot.mountSlots.every((mount) => allowedMountSlots?.includes(mount)),
      `Wearable has no valid slot mapping: ${slot.invalidSlotReason ?? slot.mountSlots.join(', ')}`);
    requireCheck((!declaredSlot.rawSlot || (declaredSlot.hostSlotValid && (declaredSlot.isMisfiledHair ? 'hair' : declaredSlot.hostSlot) === hostSlot)) &&
      (!row.hostSlot || row.hostSlot === hostSlot), 'Fitted garment host slot differs from the registered slot');

    const hasSocket = model
      ? (id) => model.body.cage.sockets.some((socket) => socket.id === id) || model.body.cage.bones.some((bone) => bone.id === id)
      : (id) => handle.avatar?.sockets.has(id);
    for (const mount of slot.mountSlots) {
      const socket = slots.mountSlots[mount].primarySocket;
      requireCheck(!socket || hasSocket(socket), `No try-on consumer for mount slot ${mount}: missing ${socket}`);
    }
    if (model) {
      requireCheck(row.ears === undefined || row.ears === hostEars,
        `Gallery try-on built ${hostEars} ears instead of the submitted ${row.ears} host`);
      requireCheck(row.wearable === undefined || isDeepStrictEqual(garment, row.wearable),
        'Live wearable descriptor differs from the garment submitted for Pass');
    } else {
      requireCheck(row.wearable === undefined, 'Garment submitted for Pass did not reach the live body-cage fitter');
      const inspected = inspectWearableDescriptor(descriptor, { garmentLike: true, hasSocket });
      requireCheck(inspected.ok && handle.mounts?.equipped.get(inspected.slot)?.item.descriptor === descriptor,
        `No mounted source descriptor: ${inspected.gaps.map((gap) => gap.detail).join(', ')}`);
    }
    const tag = model ? 'garmentId' : 'itemId';
    const fittedMesh = measureVisual(handle, (object) => object.isMesh && object.userData[tag] === entry.id);
    requireCheck(fittedMesh.vertices > 0 && fittedMesh.drawCalls > 0, 'No visible fitted mesh for the selected garment');
    if (row.metrics && model) {
      const claim = row.metrics.fittedLod0 ?? row.metrics.lods?.[0];
      requireCheck(claim?.vertices === fittedMesh.vertices && claim.drawCalls === fittedMesh.drawCalls,
        'Gallery fitted mesh differs from the reviewed garment');
    }
    return {
      consumer: model ? 'HeroModel' : 'WearableMounts', rigSchema: descriptor.rigSchema,
      hostSlot, mountSlots: slot.mountSlots, fittedMesh,
      ...(model && { hostEars, cellCount: model.fitted.voxels.length, occupancyHash: occupancyHash(model.fitted.voxels),
        poseClearance: observeHeroFit(model, entry.id) }),
    };
  } finally {
    handle?.dispose?.();
  }
}

function graphPaths(receipt, lazy) {
  const pending = [cleanRel(receipt.entryChunk)];
  const parents = new Map([[receipt.entryChunk, null]]);
  while (pending.length) {
    const file = pending.shift();
    const node = receipt.chunks?.[file];
    requireCheck(node && HASH.test(node.sha256) && Array.isArray(node.imports) &&
      Array.isArray(node.dynamicImports) && Array.isArray(node.modules), `Invalid emitted chunk record ${file}`);
    for (const dep of lazy ? [...node.imports, ...node.dynamicImports] : node.imports) {
      cleanRel(dep);
      if (parents.has(dep)) continue;
      parents.set(dep, file);
      pending.push(dep);
    }
  }
  return parents;
}

function htmlValue(html, pattern, label) {
  const matches = [...html.matchAll(pattern)];
  requireCheck(matches.length === 1, `Expected exactly one ${label} in built asset-viewer.html`);
  return matches[0][1];
}

function loadShowcase(root, buildDir, records, manifestSha256) {
  const receipt = jsonIn(buildDir, ASSET_DELIVERY_RECEIPT);
  requireCheck(receipt.version === 1 && receipt.entry === 'asset-viewer.html', 'Invalid showcase delivery receipt');
  requireCheck(receipt.manifestSha256 === manifestSha256, 'Showcase build is stale for the live packs manifest');
  const page = readIn(buildDir, receipt.entry);
  requireCheck(receipt.entrySha256 === sha256(page), 'Showcase delivery receipt is stale for the active HTML page');
  const html = page.toString('utf8');
  const script = htmlValue(html, /<script\b[^>]*\btype="module"[^>]*\bsrc="\.\/([^"#?]+)"/g, 'module entry');
  requireCheck(script === receipt.entryChunk, 'Showcase delivery receipt is stale for the active HTML module entry');
  const indexRel = htmlValue(html, /<meta\s+name="cc-catalog-index"\s+content="\.\/([^"#?]+)"/g, 'catalog URL');
  const indexHash = htmlValue(html, /<meta\s+name="cc-catalog-hash"\s+content="([a-f0-9]{12})"/g, 'catalog hash');
  const bytes = readIn(buildDir, indexRel);
  requireCheck(sha256(bytes).startsWith(indexHash) && indexRel === `assets/showcase-catalog-index-${indexHash}.json`, 'Showcase index digest differs from its HTML reference');
  const catalog = decodeCatalogIndex(JSON.parse(bytes), records);
  requireCheck(catalog, 'Showcase index schema differs from the live viewer decoder');
  return {
    root, buildDir, receipt, indexHash,
    items: indexUnique(catalog.items, (item) => item.entry.id, 'showcase'),
    lazyPaths: graphPaths(receipt, true),
    eagerPaths: graphPaths(receipt, false),
    verified: new Set(),
  };
}

function verifyShowcase(showcase, row, record, live, packSource, wearable) {
  const { receipt, lazyPaths, eagerPaths, verified } = showcase;
  const pack = receipt.packs?.[row.packId];
  requireCheck(pack?.sourceDigest === packSource.digest, 'Showcase build is stale for the live pack dependency files');
  requireCheck(pack.modulePath === path.posix.join('src/content/packs', record.modulePath) && pack.lazy === true,
    'Showcase pack is missing or loaded eagerly');
  const packChunk = pack.chunks.find((file) => lazyPaths.has(file) && !eagerPaths.has(file) && receipt.chunks[file].modules.includes(pack.modulePath));
  requireCheck(packChunk, 'No lazy chunk contains the owning pack entrypoint');
  const toCheck = [packChunk];
  const seen = new Set();
  let moduleChunk = null;
  while (toCheck.length) {
    const file = toCheck.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const chunk = receipt.chunks[file];
    if (chunk.modules.includes(row.sourceModule) && !eagerPaths.has(file)) moduleChunk ??= file;
    toCheck.push(...chunk.imports, ...chunk.dynamicImports);
  }
  requireCheck(moduleChunk, 'Delivered source module was omitted, tree-shaken or made eager in the showcase chunk graph');
  for (let file = packChunk; file !== null; file = lazyPaths.get(file)) seen.add(file);
  for (const file of eagerPaths.keys()) seen.add(file);
  let wearableChunk;
  if (wearable) {
    const preview = receipt.wearablePreview;
    showcase.wearableSourceDigest ??= computeWearablePreviewDigest(showcase.root);
    requireCheck(preview?.sourceDigest === showcase.wearableSourceDigest,
      'Showcase build is stale for the live wearable preview and its dependencies');
    wearableChunk = preview.chunks?.find((file) => lazyPaths.has(file) && receipt.chunks[file].modules.includes(WEARABLE_PREVIEW_ENTRY));
    requireCheck(wearableChunk, 'No active showcase chunk contains the wearable preview entrypoint');
    for (let file = wearableChunk; file !== null; file = lazyPaths.get(file)) toCheck.push(file);
    while (toCheck.length > 0) {
      const file = toCheck.pop();
      if (seen.has(file)) continue;
      seen.add(file);
      toCheck.push(...receipt.chunks[file].imports);
    }
  }
  for (const file of seen) {
    if (verified.has(file)) continue;
    requireCheck(sha256(readIn(showcase.buildDir, file)) === receipt.chunks[file].sha256, `Showcase chunk digest differs: ${file}`);
    verified.add(file);
  }
  const item = showcase.items.get(row.id);
  requireCheck(item?.packId === row.packId && item.entry.category === live.category &&
    item.hasBuildVisual === (typeof live.buildVisual === 'function') &&
    item.replacementSystem === (row.nonphysicalSystem ?? null), 'Asset identity, build capability or route differs in the live showcase index');
  if (!row.nonphysicalSystem) requireCheck(item.qualityStandard && !item.hiddenByDefault, 'Asset is hidden from the default showcase');
  return { indexHash: showcase.indexHash, packChunk, moduleChunk, ...(wearableChunk && { wearableChunk }),
    visibleByDefault: item.qualityStandard && !item.hiddenByDefault };
}

function readGodotReceipt(godotRoot, receiptPath, manifestSha256, entries) {
  const receipt = JSON.parse(readFileSync(receiptPath));
  requireCheck(receipt.version === 1 && receipt.manifestSha256 === manifestSha256 && receipt.headless === true,
    'Godot receipt does not identify a headless run of this manifest');
  requireCheck(receipt.sourceMode === 'full_registry', 'Godot used a fallback registry');
  const registry = readIn(godotRoot, REGISTRY_PATH);
  requireCheck(receipt.registrySha256 === sha256(registry), 'Godot registry changed since the spawn check');
  requireCheck(receipt.catalogManifestSha256 === optionalFileHash(godotRoot, CATALOG_MANIFEST),
    'Godot catalog manifest changed since the spawn check');
  requireCheck(receipt.m1ManifestSha256 === optionalFileHash(godotRoot, M1_MANIFEST),
    'Godot sample manifest changed since the placement check');
  requireCheck(receipt.placementRulesSha256 === sha256(readIn(godotRoot, PLACEMENT_RULES)),
    'Godot placement rules changed since the picker ran');
  const heroDependencies = [...entries.values()].some((row) => row.wearable !== undefined) ? GODOT_HERO_DEPENDENCIES : [];
  const extra = new Set();
  for (const row of entries.values()) {
    if (row.dressingRequest) for (const rel of DRESSER_INPUTS) extra.add(rel);
    if (APPEARANCE.has(row.category)) extra.add('scripts/npc_appearance_presenter.gd');
  }
  if (extra.has('scripts/npc_appearance_presenter.gd')) {
    for (const key of NPC_INPUTS) {
      const rel = 'data/characters/' + key + '.json';
      requireCheck(receipt.characterSha256?.[key] === sha256(readIn(path.dirname(godotRoot), rel)),
        'Stale NPC appearance input: ' + rel);
    }
  }
  for (const rel of [...GODOT_DEPENDENCIES, ...heroDependencies, ...extra]) {
    requireCheck(receipt.scriptSha256?.[rel] === sha256(readIn(godotRoot, rel)), `Godot consumer changed since the spawn check: ${rel}`);
  }
  const rows = indexUnique(receipt.entries, (row) => row?.id, 'Godot receipt');
  equalIds(entries, rows, 'Godot receipt and assigned');
  return { registry: indexUnique(JSON.parse(registry).entries, (row) => row?.id, 'Godot registry'), rows };
}

function fromRes(value) {
  requireCheck(typeof value === 'string' && value.startsWith('res://assets/catalog/'), `Expected an exact Godot catalog file, got ${value}`);
  return cleanRel(value.slice('res://'.length));
}

function summarizeCvox(cvox) {
  const histogram = new Map();
  let voxelCount = 0;
  for (const index of cvox.cells) {
    if (!index) continue;
    const { semanticMaterialId } = cvox.palette[index - 1];
    histogram.set(semanticMaterialId, (histogram.get(semanticMaterialId) ?? 0) + 1);
    voxelCount += 1;
  }
  return { voxelCount, histogram };
}

function countExposedColors({ cells, palette, dimX, dimY, dimZ }) {
  const colors = new Set();
  const strideY = dimZ * dimX;
  for (let y = 0; y < dimY; y += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      for (let x = 0; x < dimX; x += 1) {
        const offset = y * strideY + z * dimX + x;
        if (!cells[offset]) continue;
        if (x > 0 && x < dimX - 1 && cells[offset - 1] && cells[offset + 1] &&
          y > 0 && y < dimY - 1 && cells[offset - strideY] && cells[offset + strideY] &&
          z > 0 && z < dimZ - 1 && cells[offset - dimX] && cells[offset + dimX]) continue;
        const { r, g, b } = palette[cells[offset] - 1];
        colors.add((r << 16) | (g << 8) | b);
      }
    }
  }
  return colors.size;
}

function histogramBySemanticId(materials) {
  const histogram = new Map();
  for (const { semanticId, voxelCount } of materials) {
    histogram.set(semanticId, (histogram.get(semanticId) ?? 0) + voxelCount);
  }
  return histogram;
}

function sortedCounts(histogram) {
  return JSON.stringify([...histogram].sort(([a], [b]) => a - b));
}

function rawCounts(materials) {
  return JSON.stringify(materials.map(({ rawMaterialKey, voxelCount }) => [rawMaterialKey, voxelCount]).sort());
}

function verifyMeshExport(root, godotRoot, row, record, packSource, spawned) {
  requireCheck(spawned?.ok === true && spawned.mode === 'mesh' && spawned.resolvedId === row.id &&
    spawned.hydratedFrom === 'catalog' && spawned.fallback === false && spawned.meshSurfaceCount > 0,
  'Godot did not spawn the exact mesh with fallback disabled');
  const glbRel = fromRes(spawned.glbPath);
  const metaRel = fromRes(spawned.metaPath);
  const cvoxRel = fromRes(spawned.cvoxPath);
  requireCheck(path.posix.basename(glbRel) === `${row.id}.glb` &&
    path.posix.basename(metaRel) === `${row.id}.meta.json` && path.posix.basename(cvoxRel) === `${row.id}.cvox`,
  'Godot consumed unexpected artifact names');
  const glb = readIn(godotRoot, glbRel);
  const metadata = readIn(godotRoot, metaRel);
  const voxelBytes = readIn(godotRoot, cvoxRel);
  const glbSha256 = sha256(glb);
  const metaSha256 = sha256(metadata);
  const cvoxSha256 = sha256(voxelBytes);
  requireCheck(spawned.glbSha256 === glbSha256 && spawned.metaSha256 === metaSha256 && spawned.cvoxSha256 === cvoxSha256,
    'Godot receipt was generated with different export files');
  const meta = JSON.parse(metadata);
  requireCheck(meta.entryId === row.id && meta.packId === row.packId && runtimeCategory(meta) === row.category,
    'GLB metadata identity differs from the live pack entry');
  const packEntry = path.posix.join('src/content/packs', record.modulePath);
  requireCheck(meta.packSourceDigest === packSource.digest && meta.sourceDigest === packSource.files.get(packEntry),
    'Export is stale or was built from a standalone module instead of the live pack descriptor');
  requireCheck(meta.glbSha256 === glbSha256 && meta.cvoxSha256 === cvoxSha256,
    'Export bytes differ from the strict bake sidecar');
  requireCheck(meta.exportedLod === 0 && meta.strippedStaticWaterVoxels === 0, 'Strict drop-in requires an undowngraded LOD0 export without baked water');
  const report = inspectGlb(glb);
  requireCheck(report.valid && report.summary?.primitiveCount > 0, `Invalid or empty GLB: ${report.errors.join('; ')}`);
  const cvox = decodeCvox(voxelBytes);
  const { voxelCount, histogram } = summarizeCvox(cvox);
  const cvoxGrid = JSON.stringify([cvox.dimX, cvox.dimY, cvox.dimZ]);
  requireCheck(voxelCount > 0 && cvoxGrid === JSON.stringify(meta.gridDimensions) &&
    Math.abs(cvox.voxelSizeMeters - meta.voxelSizeMeters) < 1e-7, 'CVOX dimensions or scale differ from export metadata');
  const coverage = meta.semanticCoverage;
  requireCheck(coverage?.ok === true && coverage.unknownVoxelCount === 0 && coverage.voxelCount === voxelCount &&
    coverage.tableSha256 === sha256(readIn(root, SEMANTIC_TABLE)) && Array.isArray(coverage.materials),
  'Strict semantic material receipt is missing, stale or invalid');
  const declared = auditSemanticHistogram(coverage.materials.map((m) => ({ material: m.rawMaterialKey, voxelCount: m.voxelCount })), { entryId: row.id });
  requireCheck(declared.ok && sortedCounts(histogramBySemanticId(declared.materials)) === sortedCounts(histogram),
    'Declared semantic material counts disagree with the CVOX palette and occupied cells');
  if (row.metrics !== undefined) {
    const metrics = row.metrics;
    const measured = auditSemanticHistogram(metrics.materials, { entryId: row.id });
    requireCheck(measured.ok && rawCounts(measured.materials) === rawCounts(declared.materials) &&
      metrics.voxelCount === voxelCount && JSON.stringify(metrics.grid) === cvoxGrid &&
      Math.abs(metrics.voxelSizeMeters - cvox.voxelSizeMeters) < 1e-7 &&
      metrics.visibleBaseColors === countExposedColors(cvox),
    'Manifest measurements disagree with the strict bake');
  }
  return { glbSha256, metaSha256, cvoxSha256, voxelCount, meshSurfaceCount: spawned.meshSurfaceCount };
}

function checkGodotIdentity(row, live, godot) {
  const registered = godot.registry.get(row.id);
  const observed = godot.rows.get(row.id);
  requireCheck(registered?.packId === row.packId && registered.category === live.category &&
    observed?.packId === row.packId && !observed.error, observed?.error ?? 'Asset identity differs in the Godot registry');
  return { registered, observed };
}

export function verifyWorldPlacement(row, registered, observed, wearable) {
  const placement = observed.worldPlacement;
  const use = APPEARANCE.get(row.category) ?? registered.category;
  const picker = Object.hasOwn(policy.consumers, use) ? policy.consumers[use] : undefined;
  const context = placement?.context;
  requireCheck(placement?.ok === true && Object.hasOwn(PICKER_INPUTS, picker) && placement.picker === picker &&
    placement.selectedId === row.id && placement.selectedPackId === row.packId &&
    placement.selectedBaked === true && context?.preferBaked === true,
  placement?.error ?? 'Godot did not pick the exact baked ID through its supported world placement consumer');
  const inputs = ['seed', ...PICKER_INPUTS[picker]];
  requireCheck(Object.keys(context).length === inputs.length + 1 && inputs.every((key) => validPlacementInput(key, context[key])) &&
    Object.entries(row.worldPlacement ?? {}).every(([key, value]) => isDeepStrictEqual(value, context[key])),
  'Godot picker context is missing, invalid or differs from the manifest');
  requireCheck(placement.glbPath === observed.glbPath && placement.metaPath === observed.metaPath,
    'Godot picker selected different artifact paths from the files hydrated');
  if (APPEARANCE.has(row.category)) {
    const npc = placement.identity;
    const chosen = use === 'hair' ? npc?.hairstyleId : npc?.raceId;
    requireCheck(context.seed > 0 && npc?.worldSeed === context.seed && npc?.npcId === 'dropin_' + row.id &&
      chosen === row.id && npc.recipeId === row.id && npc.field === (use === 'hair' ? 'hairstyleId' : 'raceId'),
    'NPC identity or appearance recipe differs from the requested body or hair');
  }
  if (row.dressingRequest) {
    const actual = observed.dressing;
    requireCheck(actual?.ok === true && actual.invariantsPassed === true && actual.consumer === policy.interiorConsumer &&
      actual.id === row.id && actual.buildingId === row.dressingRequest.building_id &&
      actual.roomId === row.dressingRequest.room.room_id && HASH.test(actual.layoutDigest ?? '') &&
      typeof actual.placementId === 'string' && actual.placementId.length > 0 &&
      Number.isSafeInteger(actual.surfaces) && actual.surfaces > 0,
    actual?.error ?? 'SeedPropDresser did not mount the exact placement in the requested room');
  }
  if (wearable) {
    requireCheck(placement.assignedSlot === wearable.hostSlot,
      `NPC picker assigned ${placement.assignedSlot ?? 'no host slot'} instead of ${wearable.hostSlot}`);
  }
  return placement;
}

/** Check the native single-garment fit against the live JS outfit and its authored inputs. */
export function verifyGodotHeroFit(godotRoot, row, observed, wearable) {
  const fit = observed.heroFit;
  const ears = row.ears ?? 'human';
  requireCheck(fit?.ok === true && fit.id === row.id && fit.hostEars === ears && fit.poseCount === HERO_POSES.length &&
    HASH.test(fit.bundleSha256) && fit.occupancyHash === wearable?.occupancyHash &&
    Number.isSafeInteger(fit.cellCount) && fit.cellCount > 0 && fit.cellCount === wearable?.cellCount,
  fit?.error ?? 'Godot did not mount and fit the exact garment in all four hero poses');
  const bundleBytes = readIn(godotRoot, `assets/hero_wardrobe/${row.id}.json`);
  requireCheck(sha256(bundleBytes) === fit.bundleSha256, 'Godot hero-fit receipt is stale for the single-garment sidecar');
  const bundle = JSON.parse(bundleBytes);
  const body = buildHeroBody({ ears });
  requireCheck(bundle.schemaVersion === 1 && bundle.id === row.id && isDeepStrictEqual(bundle.cage, body.cage) &&
    isDeepStrictEqual(bundle.fitInput?.body, body.voxels) && isDeepStrictEqual(bundle.fitInput?.raceTraits, body.raceTraits) &&
    isDeepStrictEqual(bundle.fitInput?.garments, [row.wearable]),
  'Godot hero-fit sidecar body or single garment differs from the manifest and selected ear profile');
  const reference = bundle.fitReference;
  const poseMatrices = Object.fromEntries(HERO_POSES.map((pose) => [pose, heroPose(body.cage, pose)]));
  requireCheck(isDeepStrictEqual(bundle.poses, JSON.parse(JSON.stringify(poseMatrices))),
    'Godot hero-fit sidecar does not contain the four live hero poses');
  requireCheck(reference?.cellCount === fit.cellCount && reference.occupancyHash === fit.occupancyHash &&
    Object.keys(reference.poseAudits ?? {}).length === HERO_POSES.length &&
    HERO_POSES.every((pose) => {
      const audit = reference.poseAudits[pose];
      const preview = wearable.poseClearance[pose];
      return audit?.passed === true && audit.maxPenetrationM === preview.maxPenetrationM &&
        audit.clothClearanceM === preview.clothClearanceM;
    }), 'Godot hero-fit sidecar reference differs from the live gallery occupancy or pose clearance');
  return fit;
}

function verifyNonphysical(row, live, observed) {
  const route = resolve_use({ ...live, packId: row.packId });
  requireCheck(route.system === row.nonphysicalSystem && ['Effect', 'UI', 'Data'].includes(route.use_kind) &&
    route.asset_id === row.id && route.pack_id === row.packId && route.visible_default === true,
  `No matching enabled nonphysical route for ${row.nonphysicalSystem}: ${route.reason ?? route.system}`);
  requireCheck(observed.ok === true && observed.mode === 'nonphysical' && observed.route === route.route &&
    observed.system === route.system && observed.useKind === route.use_kind && observed.resolvedId === row.id &&
    observed.resolvedPackId === row.packId && observed.routeTarget === route.target &&
    observed.requiredCapability === route.required_capability && !observed.reason,
  observed.reason || 'Godot did not resolve the exact effect, UI or data route');
  return { system: route.system, useKind: route.use_kind, route: route.route, routeTarget: route.target,
    requiredCapability: route.required_capability, mesh: 'not_applicable' };
}

/** Read-only end-to-end check. A failed or unavailable stage blocks admission. */
export async function verifyAssetDropIn({ root, manifestPath, buildDir, godotReceipt, zipPath, zipSha256, zipManifest = 'asset-dropin.json' }) {
  const manifestBytes = readFileSync(manifestPath);
  const manifestSha256 = sha256(manifestBytes);
  const entries = validateDropInManifest(JSON.parse(manifestBytes));
  const archive = zipPath ? await verifyDropInArchive(zipPath, zipSha256, zipManifest, entries) : null;
  const packManifestBytes = readIn(root, MANIFEST_PATH);
  const manifest = JSON.parse(packManifestBytes);
  const baseUrl = pathToFileURL(fileIn(root, MANIFEST_PATH)).href;
  const records = packSources(new PackRegistry({ manifest, baseUrl }));
  const recordsById = new Map(records.map((record) => [record.packId, record]));
  const fileCache = new Map();
  const landed = new Map();
  const errors = [];
  for (const row of entries.values()) {
    try {
      landed.set(row.id, checkDropInSource(root, row, recordsById.get(row.packId), fileCache));
    } catch (error) {
      errors.push({ id: row.id, stage: 'source', message: error.message });
    }
  }
  if (errors.length > 0) return { ok: false, manifestSha256, archive, entries: [], errors };
  const { descriptors, routes } = await loadAssetCatalog(records);
  const packs = new Map(descriptors.map((pack) => [pack.packId, new Map(pack.entries.map((entry) => [entry.id, entry]))]));
  const showcase = loadShowcase(root, buildDir, records, sha256(packManifestBytes));
  const godotRoot = path.join(root, 'godot');
  const godot = readGodotReceipt(godotRoot, godotReceipt, manifestSha256, entries);
  const details = [];
  for (const row of entries.values()) {
    let stage = 'runtime';
    try {
      const live = packs.get(row.packId)?.get(row.id);
      requireCheck(live && runtimeCategory({ ...live, packId: row.packId }) === row.category,
        'Entry ID or category differs in the enabled lazy descriptor');
      if (row.nonphysicalSystem) {
        requireCheck(Object.hasOwn(SYSTEM_ROUTE_TABLE, row.nonphysicalSystem),
          `Unsupported nonphysical catalog slot: ${row.nonphysicalSystem}`);
      }
      const resolved = routes.all.find((route) => route.assetId === row.id && route.packId === row.packId);
      requireCheck(resolved && resolved.system === (row.nonphysicalSystem ?? null),
        `Runtime route differs (observed ${resolved?.system ?? '(no replacement)'})`);
      const source = landed.get(row.id);
      const record = recordsById.get(row.packId);
      const appearance = row.ears === undefined ? {} : { ears: row.ears };
      let runtime;
      if (!row.nonphysicalSystem) {
        requireCheck(routes.exact(row.packId, row.id, 'world') && routes.exact(row.packId, row.id, 'gallery') &&
          resolve_use({ ...live, packId: row.packId }).use_kind === 'Physical',
          'Physical row must reach both world and gallery');
        runtime = await observeRuntimeBuild(live, source.sourcePath, row.metrics, appearance);
        if (row.category === 'garment' || (live.category === 'garment' && row.category !== 'appearance_component')) {
          stage = 'wearable';
          runtime.wearable = observeWearableBuild(live, row.packId, row);
        }
      } else if (row.metrics && typeof live.buildVisual === 'function') {
        runtime = await observeRuntimeBuild(live, source.sourcePath, row.metrics, appearance);
      }
      stage = 'showcase';
      const gallery = verifyShowcase(showcase, row, record, live, source.packSource, runtime?.wearable);
      stage = 'godot';
      const { registered, observed } = checkGodotIdentity(row, live, godot);
      let worldPlacement = null;
      let heroFit = null;
      if (row.nonphysicalSystem) {
        requireCheck(!resolved.uses.includes('world'), 'Nonphysical entry was admitted to the world mesh route');
        runtime = { ...runtime, ...verifyNonphysical(row, live, observed) };
      } else {
        stage = 'worldPlacement';
        worldPlacement = verifyWorldPlacement(row, registered, observed, runtime.wearable);
        if (row.wearable !== undefined) {
          stage = 'godotWearable';
          heroFit = verifyGodotHeroFit(godotRoot, row, observed, runtime.wearable);
        }
      }
      stage = 'export';
      const exported = row.nonphysicalSystem ? null : verifyMeshExport(root, godotRoot, row, record, source.packSource, observed);
      details.push({ id: row.id, packId: row.packId, category: row.category, sourceModule: row.sourceModule,
        runtime, showcase: gallery, worldPlacement, ...(observed.dressing && { dressing: observed.dressing }),
        ...(heroFit && { heroFit }), exported });
    } catch (error) {
      errors.push({ id: row.id, stage, message: error.message });
    }
  }
  return { ok: errors.length === 0, manifestSha256, archive, entries: details, errors };
}
