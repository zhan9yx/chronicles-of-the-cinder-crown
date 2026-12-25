import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Euler, Matrix4, Vector3 } from 'three';

import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { actionNames, actionAliases } from '../src/core/creature_motion/CreatureActions.js';
import { variantNames } from '../src/core/creature_motion/MotionVariants.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import { oralSculpt } from '../src/core/creature_motion/OralSculpt.js';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { activityMatrix } from '../src/ai/ecology/families/ActivityMatrix.js';
import { expansionLooks } from '../src/ai/ecology/families/ExpansionLooks.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { hostileDefinitions } from '../src/ai/ecology/families/HostileFamilies.js';
import { wildDefinitions } from '../src/ai/ecology/families/WildFamilies.js';
import { domesticDefinitions } from '../src/ai/ecology/families/DomesticFamilies.js';
import { expansionDefinitions } from '../src/ai/ecology/families/ExpansionFamilies.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { postureGauge } from '../src/dev/MotionPreview.js';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

const SKILL_FILES = Object.freeze([
  'docs/voxel_v3_skills/04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md',
  'docs/voxel_v3_skills/04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md',
  'docs/voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md',
  'docs/voxel_v3_skills/12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md',
  'docs/voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md',
]);

const SPACED_MIDDLE_DOT = /\s\u00b7|\u00b7\s/;
const EMOJI_PATTERN = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

const REQUIRED_DISPATCH_FIELDS = Object.freeze([
  'packId',
  'entryId',
  'familyId',
  'matrixVersion',
  'archetype',
  'routines',
  'stimulus',
  'requiredChains',
  'anchorAliases',
  'axes',
  'limits',
  'contacts',
  'anchors',
  'separableEquipmentSlots',
  'lod',
  'fallbacks',
  'signatureOverrides',
]);

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function extractMarkedBlock(markdown, markerName) {
  const startTag = `<!-- ${markerName}:start -->`;
  const endTag = `<!-- ${markerName}:end -->`;
  const startIdx = markdown.indexOf(startTag);
  const endIdx = markdown.indexOf(endTag);
  assert.ok(startIdx !== -1, `missing start marker ${startTag}`);
  assert.ok(endIdx > startIdx, `missing end marker ${endTag}`);
  return markdown.slice(startIdx + startTag.length, endIdx).trim();
}

function parseMarkdownTable(block) {
  const lines = block
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('|') && line.endsWith('|'));
  assert.ok(lines.length >= 3, 'markdown table must have header, separator, and data rows');
  const splitRow = (line) =>
    line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim());
  const headers = splitRow(lines[0]);
  return lines.slice(2).map((line) => {
    const cells = splitRow(line);
    assert.equal(cells.length, headers.length, `row column mismatch: ${line}`);
    return cells;
  });
}

function stripTicks(cell) {
  return cell.trim().replace(/^`|`$/g, '');
}

function extractBacktickTokens(text) {
  return [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}

function extractExemplarJson(markdown, name) {
  const marker = `<!-- turn21-exemplar:${name} -->`;
  const idx = markdown.indexOf(marker);
  assert.ok(idx !== -1, `missing exemplar marker ${marker}`);
  const after = markdown.slice(idx + marker.length);
  const match = /^\s*```json\s*\n([\s\S]*?)\n```/.exec(after);
  assert.ok(match, `missing json fence after ${marker}`);
  return JSON.parse(match[1]);
}

function parseActivitySpec(cell) {
  const raw = stripTicks(cell);
  const match = /^([a-z_]+):([a-z_]+)(?:@([a-z_-]+))?$/.exec(raw);
  assert.ok(match, `invalid activity spec cell: ${cell}`);
  return {
    activity: match[1],
    key: match[2],
    anchor: match[3] && match[3] !== '-' ? match[3] : null,
  };
}

function snapJoints(handle) {
  const out = {};
  for (const [name, joint] of Object.entries(handle.joints)) {
    assert.ok(Number.isFinite(joint.rotation.x), `${name}.rotation.x finite`);
    assert.ok(Number.isFinite(joint.rotation.y), `${name}.rotation.y finite`);
    assert.ok(Number.isFinite(joint.rotation.z), `${name}.rotation.z finite`);
    out[name] = [joint.rotation.x, joint.rotation.y, joint.rotation.z];
  }
  return out;
}

function changedJoints(a, b, eps = 1e-4) {
  const names = [];
  for (const name of Object.keys(a)) {
    const [ax, ay, az] = a[name];
    const [bx, by, bz] = b[name];
    if (Math.abs(ax - bx) > eps || Math.abs(ay - by) > eps || Math.abs(az - bz) > eps) {
      names.push(name);
    }
  }
  return names;
}

function assertChainContiguous(handle, chainName, bones) {
  assert.ok(Array.isArray(bones) && bones.length > 0, `chain ${chainName} non-empty`);
  for (let i = 0; i < bones.length; i += 1) {
    const bone = handle.joints[bones[i]];
    assert.ok(bone, `missing bone ${bones[i]} in chain ${chainName}`);
    if (i > 0) {
      assert.equal(bone.parentId, bones[i - 1], `chain ${chainName} broken between ${bones[i - 1]} and ${bones[i]}`);
    }
  }
}

function assertRootUnchanged(handle, expected) {
  assert.deepEqual(
    [handle.joints.root.position.x, handle.joints.root.position.y, handle.joints.root.position.z],
    expected,
    'root.position must stay locked',
  );
  assert.deepEqual(
    [handle.joints.root.rotation.x, handle.joints.root.rotation.y, handle.joints.root.rotation.z],
    [0, 0, 0],
    'root.rotation must stay zero',
  );
}

function assertFootPadsPlanted(handle, maxDriftM = 0.001, label = '') {
  const supports = handle.motionState?.supports ?? [];
  const main = Object.values(handle.joints).find((j) => j.main);
  const mainDelta = main
    ? [
        main.position.x - main.pivotLocal.x,
        main.position.y - main.pivotLocal.y,
        main.position.z - main.pivotLocal.z,
      ]
    : [0, 0, 0];
  const world = Object.create(null);
  const rootMat = new Matrix4();
  const visit = (id) => {
    if (world[id]) return world[id];
    const j = handle.joints[id];
    const local = new Matrix4().makeRotationFromEuler(new Euler(j.rotation.x, j.rotation.y, j.rotation.z, 'XYZ'));
    const v = new Vector3(j.pivotLocal.x, j.pivotLocal.y, j.pivotLocal.z);
    if (j.main) v.add(new Vector3(mainDelta[0], mainDelta[1], mainDelta[2]));
    const parentMat = j.parentId && handle.joints[j.parentId] ? visit(j.parentId) : rootMat;
    world[id] = local.setPosition(v).premultiply(parentMat);
    return world[id];
  };
  for (const id of Object.keys(handle.joints)) visit(id);
  let checked = 0;
  for (const row of supports) {
    if (!row.stance || !(row.weight > 0) || !row.at || row.status === 'unverified') continue;
    const contact = handle.motionFit.contacts.find((c) => c.id === row.id);
    assert.ok(contact, `${label} missing contact ${row.id}`);
    const endBone = contact.chain[contact.chain.length - 1];
    const pad = new Vector3(...contact.at).applyMatrix4(world[endBone]);
    const drift = pad.distanceTo(new Vector3(...row.at));
    assert.ok(
      Number.isFinite(drift) && drift <= maxDriftM + 1e-9,
      `${label} ${row.id} foot pad drift ${(drift * 1000).toFixed(4)} mm > ${(maxDriftM * 1000).toFixed(4)} mm`,
    );
    checked += 1;
  }
  assert.ok(checked >= 1, `${label} expected at least one planted stance support`);
}

async function loadPackDescriptor(registry, packId) {
  const rec = registry.listAll().find((item) => item.packId === packId);
  assert.ok(rec, `pack ${packId} missing from manifest`);
  if (rec.enabled) return readDescriptor(rec);
  const mod = await import(rec.resolvedUrl);
  return mod.pack ?? mod.default ?? mod;
}

function buildMiniRig(options = {}) {
  const builder = rig('test_mini_rig', 0.02, 'biped', {}, options);
  const box = (g, ax, ay, az) => {
    for (let x = -1; x <= 1; x += 1) {
      for (let y = -1; y <= 1; y += 1) {
        for (let z = -1; z <= 1; z += 1) {
          g.set(ax + x, ay + y, az + z, 0x808080);
        }
      }
    }
  };
  builder.bone('root', null, [0, 0, 0], [1, 1, 1], [0, 0, 0], null);
  builder.bone('pelvis', 'root', [0, 4, 0], [5, 5, 5], [2, 2, 2], box);
  builder.bone('head', 'pelvis', [0, 8, 0], [5, 5, 5], [2, 2, 2], box);
  return builder.complete();
}

const skill11 = readRepoFile('docs/voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md');
const compiledBindings = compileBodyBindings(familyBindings);

test('Skill 11 documents exact CreatureVocabulary canonical keys, timings, aliases, wrappers, and rejections', (t) => {
  const primitiveRows = parseMarkdownTable(extractMarkedBlock(skill11, 'turn21-primitives'));
  assert.equal(primitiveRows.length, 43);

  const prodPrimitives = Object.values(creatureVocabulary.entries).filter((e) => e.category === 'primitive');
  assert.equal(prodPrimitives.length, 43);

  const seenKeys = new Set();
  for (const row of primitiveRows) {
    const [, keyCell, labelCell, solverCell, layerCell, baseCell, modeCell, timingCell, , fallbackCell] = row;
    const key = stripTicks(keyCell);
    assert.equal(seenKeys.has(key), false, `duplicate primitive ${key} in Skill 11`);
    seenKeys.add(key);

    const entry = creatureVocabulary.get(key);
    assert.ok(entry && entry.category === 'primitive', `unknown primitive ${key}`);
    assert.equal(labelCell, entry.label, `${key} label mismatch`);
    assert.equal(stripTicks(solverCell), entry.solver, `${key} solver mismatch`);
    assert.equal(stripTicks(layerCell), entry.layer, `${key} layer mismatch`);
    assert.equal(stripTicks(baseCell), entry.baseClip, `${key} baseClip mismatch`);
    assert.equal(stripTicks(modeCell), entry.mode, `${key} mode mismatch`);

    const [enter, hold, exit] = timingCell.split('/').map(Number);
    assert.deepEqual([enter, hold, exit], [entry.timing.enter, entry.timing.hold, entry.timing.exit], `${key} timing`);

    const docFallbacks = extractBacktickTokens(fallbackCell);
    assert.deepEqual(docFallbacks, [...entry.fallbacks], `${key} fallbacks mismatch`);
  }
  assert.deepEqual([...seenKeys].sort(), prodPrimitives.map((e) => e.key).sort());

  for (const key of Object.keys(actionNames)) {
    assert.ok(skill11.includes(key), `Skill 11 missing base action ${key}`);
  }
  for (const key of creatureVocabulary.legacySlots) {
    assert.ok(skill11.includes(`\`${key}\``), `Skill 11 missing legacy slot ${key}`);
  }
  for (const key of Object.keys(creatureVocabulary.conditional)) {
    assert.ok(skill11.includes(`\`${key}\``), `Skill 11 missing conditional ${key}`);
  }
  for (const key of Object.keys(variantNames)) {
    assert.ok(skill11.includes(`\`${key}\``), `Skill 11 missing variant ${key}`);
  }
  for (const [alias, target] of Object.entries(actionAliases)) {
    assert.ok(skill11.includes(`\`${alias}\``) && skill11.includes(`\`${target}\``), `missing alias ${alias}->${target}`);
  }
  for (const [wrapKey, meta] of Object.entries(creatureVocabulary.legacyWrappers)) {
    assert.ok(skill11.includes(`\`${wrapKey}\``), `missing legacyWrapper ${wrapKey}`);
    for (const [entryId, target] of Object.entries(meta.allowedEntries)) {
      assert.ok(skill11.includes(`\`${entryId}\``), `missing legacyWrapper entry ${entryId}`);
      assert.ok(skill11.includes(`\`${target}\``), `missing legacyWrapper target ${target}`);
    }
  }
  for (const ch of creatureVocabulary.channels) {
    assert.ok(skill11.includes(`\`${ch}\``), `missing channel ${ch}`);
  }
  for (const layer of Object.keys(creatureVocabulary.layers)) {
    assert.ok(skill11.includes(`\`${layer}\``), `missing layer ${layer}`);
  }
  for (const phase of creatureVocabulary.phases) {
    assert.ok(skill11.includes(`\`${phase}\``), `missing phase ${phase}`);
  }
  for (const solver of Object.keys(creatureVocabulary.solvers)) {
    assert.ok(skill11.includes(`\`${solver}\``), `missing solver ${solver}`);
  }
  for (const alias of Object.keys(creatureVocabulary.anchorAliases)) {
    assert.ok(skill11.includes(`\`${alias}\``), `missing anchorAlias ${alias}`);
  }

  // Real failure and rejection paths on CreatureVocabulary.
  const baseBinding = { archetype: 'biped', implementations: ['base', 'social', 'habit', 'posture_cycle'], availableActions: ['idle', 'walk'] };
  const unknownRes = creatureVocabulary.resolve({ key: 'invented_dance', binding: baseBinding, context: {} });
  assert.equal(unknownRes.ok, false);
  assert.equal(unknownRes.reason, 'unknown_action');

  const cycleRes = creatureVocabulary.validateAliases({ alpha: 'beta', beta: 'alpha' });
  assert.equal(cycleRes.ok, false);
  assert.equal(cycleRes.reason, 'alias_cycle');

  const shadowRes = creatureVocabulary.validateAliases({ walk: 'run' });
  assert.equal(shadowRes.ok, false);
  assert.equal(shadowRes.reason, 'alias_shadows_standard');

  const wrapperRes = creatureVocabulary.resolve({
    key: 'dash',
    binding: { ...baseBinding, entryId: 'c10_amb_stream_red_koi', implementations: ['base', 'legacy_wrapper'] },
    context: {},
  });
  assert.equal(wrapperRes.ok, false);
  assert.equal(wrapperRes.reason, 'unproven_wrapper');

  const children = [];
  const stageGroup = {
    add(obj) {
      children.push(obj);
    },
    remove(obj) {
      const idx = children.indexOf(obj);
      if (idx >= 0) children.splice(idx, 1);
    },
  };
  const gaugeHandle = {
    motionFit: { preset: 'humanoid', anchors: [{ id: 'seat' }] },
    bounds: { min: { y: 0 }, max: { y: 1.7 } },
  };
  const gauge = postureGauge(gaugeHandle, stageGroup, 'sit');
  assert.ok(gauge, 'postureGauge returns a gauge for humanoid handle with seat anchor');
  t.after(() => gauge.dispose());
  assert.equal(gauge.surface.previewGauge, true);
  assert.equal(gauge.surface.kind, 'preview_gauge');
  assert.equal(children.length, 1);
  const sitBinding = {
    archetype: 'biped',
    preset: 'humanoid',
    chains: { torso: true, legs: true },
    anchors: ['seat'],
    implementations: ['base', 'posture_cycle'],
  };
  const gaugeDenied = creatureVocabulary.resolve({ key: 'sit', binding: sitBinding, context: { surface: gauge.surface } });
  assert.equal(gaugeDenied.ok, false);
  assert.equal(gaugeDenied.reason, 'preview_only_surface');
  const gaugeAllowed = creatureVocabulary.resolve({
    key: 'sit',
    binding: sitBinding,
    context: { surface: gauge.surface, allowPreviewGauge: true },
  });
  assert.equal(gaugeAllowed.ok, true);
});

test('Skill 11 49-family matrix matches ActivityMatrix, FamilyCatalog, FamilyBindings, ExpansionLooks, and legacy sources ID-by-ID', async () => {
  const legacyRows = parseMarkdownTable(extractMarkedBlock(skill11, 'turn21-matrix-legacy'));
  const expansionRows = parseMarkdownTable(extractMarkedBlock(skill11, 'turn21-matrix-expansion'));
  assert.equal(legacyRows.length, 30);
  assert.equal(expansionRows.length, 19);

  const sourceFileById = new Map();
  for (const row of hostileDefinitions) sourceFileById.set(row.definition.id, 'HostileFamilies.js');
  for (const row of wildDefinitions) sourceFileById.set(row.definition.id, 'WildFamilies.js');
  for (const row of domesticDefinitions) sourceFileById.set(row.definition.id, 'DomesticFamilies.js');
  for (const row of expansionDefinitions) sourceFileById.set(row.definition.id, 'ExpansionFamilies.js');

  const speciesRaw = JSON.parse(readRepoFile('src/content/world_registry/20_ecology/species.json'));
  const speciesList = Array.isArray(speciesRaw)
    ? speciesRaw
    : speciesRaw.items || speciesRaw.entries || Object.values(speciesRaw).find(Array.isArray);
  const speciesCards = new Map(speciesList.map((card) => [card.id, card]));

  const registry = new PackRegistry();
  const familyModelRefs = new Map();
  for (const packId of [
    'pack_fauna_creature_families_core',
    'pack_fauna_creature_families_hostiles',
    'pack_fauna_creature_families_wildlife',
    'pack_fauna_creature_families_expansion',
  ]) {
    const pack = await loadPackDescriptor(registry, packId);
    for (const entry of pack.entries) {
      const fid = entry.creatureFamily?.id;
      if (!fid) continue;
      if (!familyModelRefs.has(fid)) familyModelRefs.set(fid, []);
      familyModelRefs.get(fid).push(`${packId}/${entry.id}`);
    }
  }

  const fbByFamily = new Map();
  const fbArchetypes = new Set();
  for (const def of familyBindings) {
    if (def.familyId) fbByFamily.set(def.familyId, def);
    else if (def.archetype) fbArchetypes.add(def.archetype);
  }
  assert.equal(fbArchetypes.size, 8);
  assert.equal(fbByFamily.size, 51);

  // Verify ExpansionLooks totals across all 21 expansion families (19 base+elite pairs + 2 base-only).
  let totalLooks = 0;
  let totalExplicit = 0;
  let totalGaps = 0;
  let implicitNullRecords = 0;
  let implicitNullTuples = 0;
  for (const entry of Object.values(expansionLooks)) {
    totalLooks += entry.looks.length;
    totalExplicit += (entry.models.base.explicitLookCount || 0) + (entry.models.elite?.explicitLookCount || 0);
    totalGaps += entry.gaps.length;
    for (const gap of entry.gaps) {
      if (gap.code === 'implicit_null_specialty_excluded') {
        implicitNullRecords += 1;
        implicitNullTuples += Array.isArray(gap.requested) ? gap.requested.length : 0;
      }
    }
  }
  assert.equal(Object.keys(expansionLooks).length, 21);
  assert.equal(totalLooks, 472);
  assert.equal(totalExplicit, 386);
  assert.equal(totalGaps, 60);
  assert.equal(implicitNullRecords, 9);
  assert.equal(implicitNullTuples, 18);

  // Verify ActivityMatrix totals across all 51 families.
  const allActivities = new Set();
  const allPrims = new Set();
  let matrixEntryCount = 0;
  for (const row of Object.values(activityMatrix)) {
    for (const item of [...row.routines, ...row.reactions]) {
      matrixEntryCount += 1;
      allActivities.add(item.activity);
      if (item.primitive) allPrims.add(item.primitive);
    }
  }
  assert.equal(Object.keys(activityMatrix).length, 51);
  assert.equal(matrixEntryCount, 997);
  assert.equal(allActivities.size, 127);
  assert.equal(allPrims.size, 45);

  const seenIds = new Set();
  let legacyModelCount = 0;
  let expansionModelCount = 0;

  const verifyRow = (id, speciesId, sourceFile, modelsCell, cardAssetCell, relSocCell, archCell, r1Cell, r2Cell, rxCell, isExpansion) => {
    assert.equal(seenIds.has(id), false, `duplicate family id ${id}`);
    seenIds.add(id);

    const prof = families.byCard[id];
    const am = activityMatrix[id];
    const fb = fbByFamily.get(id);
    assert.ok(prof, `missing FamilyCatalog entry ${id}`);
    assert.ok(am, `missing ActivityMatrix entry ${id}`);
    assert.ok(fb, `missing FamilyBindings entry ${id}`);

    assert.equal(speciesId, prof.speciesId, `${id} speciesId mismatch vs FamilyCatalog`);
    assert.equal(speciesId, am.speciesId, `${id} speciesId mismatch vs ActivityMatrix`);
    assert.equal(sourceFile, sourceFileById.get(id), `${id} sourceFile mismatch`);

    const [relation, social] = relSocCell.split('/').map((s) => s.trim());
    assert.equal(relation, prof.family.relation ?? prof.relation, `${id} relation mismatch`);
    assert.equal(social, prof.family.social ?? prof.social, `${id} social mismatch vs FamilyCatalog`);
    assert.equal(social, am.social, `${id} social mismatch vs ActivityMatrix`);

    const archetype = stripTicks(archCell);
    assert.equal(archetype, prof.family.archetype, `${id} archetype mismatch vs FamilyCatalog`);
    assert.equal(archetype, am.archetype, `${id} archetype mismatch vs ActivityMatrix`);
    assert.equal(archetype, fb.archetype, `${id} archetype mismatch vs FamilyBindings`);

    const docModels = extractBacktickTokens(modelsCell).sort();
    const realModels = [...(familyModelRefs.get(id) || [])].sort();
    assert.deepEqual(docModels, realModels, `${id} family model refs mismatch`);
    if (isExpansion) expansionModelCount += realModels.length;
    else legacyModelCount += realModels.length;

    if (!isExpansion) {
      const card = speciesCards.get(id);
      assert.ok(card, `missing species.json card ${id}`);
      const expectedAsset = Array.isArray(card.asset) ? card.asset.join('/') : '-';
      const docAsset = cardAssetCell === '-' ? '-' : stripTicks(cardAssetCell);
      assert.ok(
        docAsset === expectedAsset || realModels.includes(expectedAsset),
        `${id} species.json asset mismatch: doc=${docAsset}, actual=${expectedAsset}`,
      );
    } else {
      assert.ok(expansionLooks[id], `missing ExpansionLooks entry ${id}`);
    }

    const r1 = parseActivitySpec(r1Cell);
    const r2 = parseActivitySpec(r2Cell);
    const rx = parseActivitySpec(rxCell);
    const matchEntry = (list, spec, exclude = null) =>
      list.find(
        (item) =>
          item !== exclude &&
          item.activity === spec.activity &&
          (item.primitive ?? item.baseClip) === spec.key &&
          (spec.anchor === null || item.anchor?.primary === spec.anchor),
      );
    const e1 = matchEntry(am.routines, r1);
    assert.ok(e1, `${id} routine 1 not found in ActivityMatrix: ${r1Cell}`);
    const e2 = matchEntry(am.routines, r2, e1);
    assert.ok(e2, `${id} routine 2 not found (distinct from R1) in ActivityMatrix: ${r2Cell}`);
    const e3 = matchEntry(am.reactions, rx);
    assert.ok(e3, `${id} reaction not found in ActivityMatrix: ${rxCell}`);
  };

  for (const row of legacyRows) {
    const [idC, spC, srcC, modC, assetC, rsC, archC, r1C, r2C, rxC] = row;
    verifyRow(stripTicks(idC), stripTicks(spC), stripTicks(srcC), modC, assetC, rsC, archC, r1C, r2C, rxC, false);
  }
  for (const row of expansionRows) {
    const [idC, spC, srcC, modC, rsC, archC, r1C, r2C, rxC] = row;
    verifyRow(stripTicks(idC), stripTicks(spC), stripTicks(srcC), modC, '-', rsC, archC, r1C, r2C, rxC, true);
  }

  const baseOnlyExpansionIds = ['crow', 'wind_sprite'];
  for (const id of baseOnlyExpansionIds) {
    assert.equal(seenIds.has(id), false);
    seenIds.add(id);
    const prof = families.byCard[id];
    const am = activityMatrix[id];
    const fb = fbByFamily.get(id);
    assert.ok(prof && am && fb && expansionLooks[id], `base-only expansion parity missing for ${id}`);
    assert.equal(sourceFileById.get(id), 'ExpansionFamilies.js');
    assert.equal(am.speciesId, prof.speciesId);
    assert.equal(am.archetype, prof.family.archetype);
    assert.equal(fb.archetype, prof.family.archetype);
    assert.equal(am.social, prof.family.social);
    assert.deepEqual(familyModelRefs.get(id), [`pack_fauna_creature_families_expansion/cfam_${id}_base`]);
    expansionModelCount += 1;
  }

  assert.equal(legacyModelCount, 34);
  assert.equal(expansionModelCount, 40);
  assert.deepEqual([...seenIds].sort(), Object.keys(activityMatrix).sort());
  assert.deepEqual([...seenIds].sort(), Object.keys(families.byCard).sort());
  assert.deepEqual([...seenIds].sort(), [...fbByFamily.keys()].sort());
});

test('Extracted boarfolk exemplar parses cleanly and executes against real cfam_boarfolk_base LOD0/1', async (t) => {
  const ex = extractExemplarJson(skill11, 'boarfolk');
  for (const field of REQUIRED_DISPATCH_FIELDS) {
    assert.ok(Object.hasOwn(ex, field), `boarfolk exemplar missing field ${field}`);
  }
  assert.ok(ex.signatureOverrides.length <= 2);
  for (const ov of ex.signatureOverrides) {
    assert.equal(ov.replacesStandardAction, false);
    assert.equal(ov.writesWorldState, false);
    assert.equal(Object.hasOwn(actionNames, ov.id), false);
  }

  // Verify look tuple exists in ExpansionLooks.
  const tier1Looks = expansionLooks.boarfolk.tiers[1].looks;
  assert.ok(
    tier1Looks.some((row) => JSON.stringify(row) === JSON.stringify(ex.look)),
    'boarfolk exemplar look must be reachable in ExpansionLooks tier 1',
  );

  // Verify exemplar routines/stimulus align with ActivityMatrix.
  const am = activityMatrix[ex.familyId];
  assert.equal(ex.matrixVersion, am.version);
  for (const rt of ex.routines) {
    const hit = am.routines.find(
      (item) => item.activity === rt.activity && item.primitive === rt.primitive && item.anchor.primary === rt.anchor,
    );
    assert.ok(hit, `boarfolk routine ${rt.activity} missing from ActivityMatrix`);
    assert.equal(hit.fallback.primitive ?? hit.fallback.baseClip, rt.fallback);
  }
  const stimHit = am.reactions.find((item) => item.activity === ex.stimulus.activity && item.primitive === ex.stimulus.primitive);
  assert.ok(stimHit, 'boarfolk stimulus missing from ActivityMatrix');
  assert.equal(stimHit.fallback.primitive ?? stimHit.fallback.baseClip, ex.stimulus.fallback);

  const registry = new PackRegistry();
  const expPack = await loadPackDescriptor(registry, ex.packId);
  const entry = expPack.entries.find((item) => item.id === ex.entryId);
  assert.ok(entry, `missing entry ${ex.entryId}`);

  const h0 = await entry.buildVisual({ lodLevel: 0, look: ex.look, ...ex.look, instanceId: 'boar_ex_0' });
  const h1 = await entry.buildVisual({ lodLevel: 1, look: ex.look, ...ex.look, instanceId: 'boar_ex_1' });
  t.after(() => {
    h0.dispose();
    h1.dispose();
  });

  for (const [handle, lodCfg] of [
    [h0, ex.lod.lod0],
    [h1, ex.lod.lod1],
  ]) {
    assert.equal(handle.lodStep, lodCfg.lodStep);
    assert.equal(Object.keys(handle.joints).length, lodCfg.expectedJointCount);
    assert.deepEqual(handle.clips, ex.legacyFiveSlots);
    assert.equal(handle.special, ex.special);
    assert.deepEqual(handle.oral.reversedCalls, []);
    for (const [chainName, bones] of Object.entries(ex.requiredChains)) {
      assertChainContiguous(handle, chainName, bones);
    }
    assert.deepEqual(
      handle.motionFit.contacts.map((c) => c.id),
      ex.contacts.map((c) => c.id),
    );
    assert.deepEqual(
      handle.motionFit.anchors.map((a) => a.id),
      ex.anchors,
    );
    const resolved = compiledBindings.resolve({ entry, variant: ex.look, nodes: Object.values(handle.joints) });
    assert.deepEqual(resolved.gaps, []);
    const socketIds = resolved.wearable.sockets.map((s) => s.socketId).sort();
    assert.deepEqual(socketIds, [...lodCfg.requireSockets].sort());
    assert.deepEqual(
      [...resolved.equipmentSlots.boundSlotIds].sort(),
      ['back', 'bow', 'head', 'horn', 'main_hand', 'off_hand', 'shield'].sort(),
    );
    handle.setBodyBinding(resolved);
  }

  // Verify declared jaw/head/arm limits match real handle.
  for (const [boneName, expectedLim] of Object.entries(ex.limits)) {
    const actual = h0.joints[boneName].limits;
    assert.deepEqual(actual.rx, expectedLim.rx, `${boneName} rx limit`);
    assert.deepEqual(actual.ry, expectedLim.ry, `${boneName} ry limit`);
    assert.deepEqual(actual.rz, expectedLim.rz, `${boneName} rz limit`);
    if (expectedLim.bend !== undefined) assert.equal(actual.bend, expectedLim.bend, `${boneName} bend limit`);
  }

  // Verify action resolution and negative fallback.
  assert.equal(h0.resolveAction('sniff', { sourceActive: true, targetLocal: [0, 0.4, 1] }).ok, true);
  assert.equal(h0.resolveAction('claim', { targetLocal: [0, 0.4, 1] }).ok, true);
  const startleRes = h0.resolveAction('startle', {});
  assert.equal(startleRes.ok, true);
  assert.equal(startleRes.mode, 'once');

  const flyRes = h0.resolveAction('fly_flap', {});
  assert.equal(flyRes.ok, false);
  assert.equal(flyRes.reason, 'not_available');
  assert.equal(flyRes.fallback, ex.fallbacks.missing_fly);

  // Verify real joint output, distinct chains, hand occupancy, and equip/unequip/broken arm.
  const rootPos = [h0.joints.root.position.x, h0.joints.root.position.y, h0.joints.root.position.z];
  h0.animate(1.0, 'idle');
  const idlePose = snapJoints(h0);

  h0.clearOverlays();
  h0.animate(1.0, 'idle', { overlays: [{ key: 'sniff', phase: 'hold', u: 0.5, weight: 1, targetLocal: [0, 0.4, 1], sourceActive: true }] });
  const sniffPose = snapJoints(h0);
  const sniffChanged = changedJoints(idlePose, sniffPose);
  assert.ok(sniffChanged.includes('head') && sniffChanged.includes('neck'), `sniff must move head/neck, got ${sniffChanged}`);
  assertRootUnchanged(h0, rootPos);

  h0.clearOverlays();
  h0.animate(1.0, 'idle', { overlays: [{ key: 'claim', phase: 'hold', u: 0.5, weight: 1, targetLocal: [0, 0.4, 1] }] });
  const claimPose = snapJoints(h0);
  const claimChanged = changedJoints(idlePose, claimPose);
  assert.ok(claimChanged.includes('arm_R_upper'), `claim must move arm_R_upper, got ${claimChanged}`);
  assert.ok(changedJoints(sniffPose, claimPose).includes('arm_R_upper'), 'sniff and claim must differ in moving chains');

  // Both hands occupied omits arm_R from claim and rejects offer -> nod.
  h0.clearOverlays();
  h0.animate(1.0, 'idle', {
    overlays: [{ key: 'claim', phase: 'hold', u: 0.5, weight: 1, targetLocal: [0, 0.4, 1], occupiedHands: ['arm_L', 'arm_R'] }],
  });
  const claimOccPose = snapJoints(h0);
  assert.equal(changedJoints(idlePose, claimOccPose).includes('arm_R_upper'), false);
  const offerOcc = h0.resolveAction('offer', { targetLocal: [0, 0.4, 1], occupiedHands: ['arm_L', 'arm_R'] });
  assert.equal(offerOcc.ok, false);
  assert.equal(offerOcc.reason, 'hand_occupied');
  assert.equal(offerOcc.fallback, ex.fallbacks.hand_occupied_both_offer);

  // Equip bow, unequip, broken arm_R, invalid timeline.
  const timeline = { startMs: 0, activeAtMs: 450, recoverAtMs: 800, endMs: 1150, elapsedMs: 600 };
  const badTl = h0.resolveAction('draw_bow', { equipment: ['bow'], authorizedSkills: ['bow_projectile'], timeline: { phase: 'hold' } });
  assert.equal(badTl.ok, false);
  assert.equal(badTl.reason, 'invalid_timeline');

  h0.clearOverlays();
  h0.animate(1.0, 'idle', {
    overlays: [{ key: 'draw_bow', timeline, equipment: ['bow'], authorizedSkills: ['bow_projectile'] }],
  });
  const bowPose = snapJoints(h0);
  const bowChanged = changedJoints(idlePose, bowPose);
  assert.ok(bowChanged.includes('arm_L_upper') && bowChanged.includes('arm_R_upper'), 'draw_bow moves both arms');

  h0.clearOverlays();
  h0.animate(1.0, 'idle', {
    overlays: [{ key: 'draw_bow', timeline, equipment: [], authorizedSkills: ['bow_projectile'] }],
  });
  assert.deepEqual(changedJoints(idlePose, snapJoints(h0)), []);
  assert.equal(h0.motionState.composition.rejected[0].reason, 'missing_equipment');

  h0.clearOverlays();
  h0.animate(1.0, 'idle', {
    overlays: [{ key: 'draw_bow', timeline, equipment: ['bow'], authorizedSkills: ['bow_projectile'], brokenParts: ['arm_R'] }],
  });
  assert.deepEqual(changedJoints(idlePose, snapJoints(h0)), []);
  assert.equal(h0.motionState.composition.rejected[0].reason, 'broken_limb');

  // Equip shield and check unauthorized skill fallback.
  h0.clearOverlays();
  h0.animate(1.0, 'idle', {
    overlays: [{ key: 'guard_shield', timeline, equipment: ['shield'], authorizedSkills: ['guard_parry'] }],
  });
  assert.ok(changedJoints(idlePose, snapJoints(h0)).includes('arm_L_upper'), 'guard_shield moves arm_L');
  const unauthShield = h0.resolveAction('guard_shield', { equipment: ['shield'], authorizedSkills: [], timeline });
  assert.equal(unauthShield.ok, false);
  assert.equal(unauthShield.reason, 'unauthorized_skill');
  assert.equal(unauthShield.fallback, ex.fallbacks.missing_equipment_shield);

  // Startle passes across enter/hold/exit under strict default 1 mm foot-pad drift tolerance
  // without moving root (legacy unplanted_foot rejection is verified on an isolated fixture in
  // tests/turn22-ac2-review.test.js).
  let startleHoldChanged = [];
  for (const [phase, u] of [['enter', 0.5], ['hold', 0.5], ['exit', 0.5]]) {
    h0.clearOverlays();
    h0.animate(1.0, 'idle', { overlays: [{ key: 'startle', phase, u, weight: 1 }] });
    assert.ok(
      h0.motionState.composition.applied.some((a) => a.key === 'startle'),
      `boarfolk startle must apply in phase ${phase}`,
    );
    assert.deepEqual(
      h0.motionState.composition.rejected,
      [],
      `boarfolk startle must not reject in phase ${phase}`,
    );
    assertRootUnchanged(h0, rootPos);
    assertFootPadsPlanted(h0, 0.001, `boarfolk_startle_${phase}`);
    if (phase === 'hold') startleHoldChanged = changedJoints(idlePose, snapJoints(h0));
  }
  assert.ok(startleHoldChanged.length > 0, 'boarfolk startle hold must produce visible joint output');

  // Jaw remains inside tusk-clearance limit across oral clips.
  for (const clip of ['idle', 'roar', 'attack_bite']) {
    h0.clearOverlays();
    h0.animate(1.25, clip);
    const jawRx = h0.joints.jaw.rotation.x;
    assert.ok(jawRx >= ex.limits.jaw.rx[0] - 1e-6 && jawRx <= ex.limits.jaw.rx[1] + 1e-6, `jaw out of bounds on ${clip}: ${jawRx}`);
  }

  // Clone independence and disposal.
  const clone = h0.bindMotion(null, undefined, 'boar_clone_a');
  t.after(() => clone.dispose());
  assert.equal(clone.update(1.0, 'idle'), true);
  h0.dispose();
  assert.equal(h0.disposed, true);
  assert.equal(h0.animate(1.5, 'idle'), false);
  assert.equal(clone.update(1.5, 'idle'), true);
});

test('Extracted frog exemplar parses cleanly, verifies override/family refs, and executes LOD0/1 phases', async (t) => {
  const ex = extractExemplarJson(skill11, 'frog');
  for (const field of REQUIRED_DISPATCH_FIELDS) {
    assert.ok(Object.hasOwn(ex, field), `frog exemplar missing field ${field}`);
  }
  assert.equal(ex.signatureOverrides.length, 0);

  // Verify species.json reference and final override modules exist.
  const speciesRaw = JSON.parse(readRepoFile('src/content/world_registry/20_ecology/species.json'));
  const speciesList = Array.isArray(speciesRaw)
    ? speciesRaw
    : speciesRaw.items || speciesRaw.entries || Object.values(speciesRaw).find(Array.isArray);
  const frogCard = speciesList.find((card) => card.id === 'frog');
  assert.deepEqual(frogCard.asset, [ex.packId, ex.entryId]);
  assert.equal(fs.existsSync(path.join(ROOT, ex.finalOverrideModule)), true);
  assert.equal(fs.existsSync(path.join(ROOT, ex.familyBindingRef.finalOverrideModule)), true);

  // Verify ActivityMatrix alignment.
  const am = activityMatrix[ex.familyId];
  assert.equal(ex.matrixVersion, am.version);
  for (const rt of ex.routines) {
    const hit = am.routines.find(
      (item) => item.activity === rt.activity && item.primitive === rt.primitive && item.anchor.primary === rt.anchor,
    );
    assert.ok(hit, `frog routine ${rt.activity} missing from ActivityMatrix`);
    assert.equal(hit.fallback.primitive ?? hit.fallback.baseClip, rt.fallback);
  }
  const stimHit = am.reactions.find((item) => item.activity === ex.stimulus.activity && item.primitive === ex.stimulus.primitive);
  assert.ok(stimHit, 'frog jump reaction missing from ActivityMatrix');
  assert.equal(stimHit.fallback.primitive ?? stimHit.fallback.baseClip, ex.stimulus.fallback);

  const registry = new PackRegistry();
  const faunaPack = await loadPackDescriptor(registry, ex.packId);
  const entry = faunaPack.entries.find((item) => item.id === ex.entryId);
  assert.ok(entry, `missing entry ${ex.entryId}`);

  const famPack = await loadPackDescriptor(registry, ex.familyBindingRef.packId);
  const famEntry = famPack.entries.find((item) => item.id === ex.familyBindingRef.entryId);
  assert.ok(famEntry, `missing family entry ${ex.familyBindingRef.entryId}`);
  assert.equal(famEntry.creatureFamily.id, 'frog');
  assert.deepEqual(famEntry.creatureFamily.ranks, ex.familyBindingRef.ranks);
  assert.deepEqual(famEntry.creatureFamily.forms, ex.familyBindingRef.forms);

  const f0 = await entry.buildVisual({ lodLevel: 0, instanceId: 'frog_ex_0' });
  const f1 = await entry.buildVisual({ lodLevel: 1, instanceId: 'frog_ex_1' });
  const ff0 = await famEntry.buildVisual({ lodLevel: 0, instanceId: 'frog_fam_0' });
  t.after(() => {
    f0.dispose();
    f1.dispose();
    ff0.dispose();
  });

  for (const [handle, lodCfg] of [
    [f0, ex.lod.lod0],
    [f1, ex.lod.lod1],
  ]) {
    assert.equal(handle.lodStep, lodCfg.lodStep);
    assert.equal(Object.keys(handle.joints).length, lodCfg.expectedJointCount);
    assert.deepEqual(handle.clips, ex.legacyFiveSlots);
    assert.equal(handle.special, ex.special);
    assert.deepEqual(handle.oral.reversedCalls, []);
    assert.equal(handle.oral.condyle.ok, true);
    assert.equal(handle.oral.condyle.clamped, true);
    assert.deepEqual(handle.joints.jaw.limits.rx, ex.limits.jaw.rx);
    for (const [chainName, bones] of Object.entries(ex.requiredChains)) {
      assertChainContiguous(handle, chainName, bones);
    }
    assert.deepEqual(
      handle.motionFit.anchors.map((a) => a.id),
      lodCfg.requireAnchors,
    );
    assert.deepEqual(
      handle.motionFit.contacts.map((c) => c.id),
      ex.contacts.map((c) => c.id),
    );
  }

  // Swim is absent on card ref c2_fauna_pond_green_frog but present on family entry c4_wildlife_frog.
  const cardSwim = f0.resolveAction('swim', { environment: 'water' });
  assert.equal(cardSwim.ok, false);
  assert.equal(cardSwim.reason, 'not_available');
  assert.equal(cardSwim.fallback, ex.fallbacks.missing_swim_on_card_ref);
  assert.equal(ff0.resolveAction('swim', { environment: 'water' }).ok, true);

  // Settle, peck (reachable vs residual_exceeded), hop (missing landing vs 3 phases).
  const rootPos = [f0.joints.root.position.x, f0.joints.root.position.y, f0.joints.root.position.z];
  f0.animate(1.0, 'idle');
  const idlePose = snapJoints(f0);

  f0.clearOverlays();
  f0.animate(1.0, 'idle', { overlays: [{ key: 'settle', phase: 'hold', u: 0.5, weight: 1, support: true, surface: { at: [0, 0, 0] } }] });
  const settlePose = snapJoints(f0);
  const settleChanged = changedJoints(idlePose, settlePose);
  assert.ok(settleChanged.includes('torso') && settleChanged.includes('leg_BL_upper'));
  assertRootUnchanged(f0, rootPos);

  // Legacy target [0, 0.09, 0.145] exceeds the rigid head->muzzle sphere by ~8.72 mm on the
  // W300 S1 grounded idle pose (pelvis no longer carries breath p.y; was ~4.58 mm pre-S1) and must
  // be rejected under the strict default 1 mm tolerance (never relaxed to 3 cm).
  f0.clearOverlays();
  f0.animate(1.0, 'idle');
  const muzzle = f0.motionFit.anchors.find((a) => a.id === 'muzzle');
  const headPos = new Vector3().setFromMatrixPosition({ elements: f0.motionState.worldByBone.head });
  const radius = new Vector3(...muzzle.at).length();
  const excessM = headPos.distanceTo(new Vector3(0, 0.09, 0.145)) - radius;
  assert.ok(excessM > 0.008 && excessM < 0.0095, `expected ~8.72 mm rigid sphere excess, got ${(excessM * 1000).toFixed(3)} mm`);

  f0.animate(1.0, 'idle', {
    overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: [0, 0.09, 0.145], reachable: true }],
  });
  const peckNearMiss = f0.motionState.composition.rejected.find((r) => r.key === 'peck');
  assert.ok(peckNearMiss, '[0, 0.09, 0.145] must be rejected under strict 1 mm default');
  assert.equal(peckNearMiss.reason, 'residual_exceeded');
  assert.equal(peckNearMiss.fallback, 'look');
  assert.equal(peckNearMiss.maxResidualM, 0.001);

  // Reachable rotated control on the rigid head->muzzle sphere passes under strict 1 mm default.
  const muzzleWorld = new Vector3(...muzzle.at).applyMatrix4({ elements: f0.motionState.worldByBone.head });
  const aimDir = muzzleWorld.clone().sub(headPos).normalize();
  const sphereDir = new Vector3(aimDir.x + 0.1, aimDir.y - 0.12, aimDir.z).normalize();
  const reachableTarget = headPos.clone().addScaledVector(sphereDir, radius).toArray();
  f0.clearOverlays();
  f0.animate(1.0, 'idle', {
    overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: reachableTarget, reachable: true }],
  });
  const peckOk = f0.motionState.composition.applied.find((a) => a.key === 'peck');
  assert.ok(peckOk, 'reachable rigid-sphere peck control must succeed under strict 1 mm default');
  assert.ok(peckOk.residualM <= 0.001, `peck residual ${peckOk.residualM} > 0.001`);
  const peckPose = snapJoints(f0);
  assert.ok(changedJoints(idlePose, peckPose).includes('head'));
  assert.ok(changedJoints(settlePose, peckPose).includes('head'));

  f0.clearOverlays();
  f0.animate(1.0, 'idle', {
    overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: [0, 0.02, 0.25], reachable: true }],
  });
  assert.equal(f0.motionState.composition.rejected[0].reason, 'residual_exceeded');
  assert.equal(f0.motionState.composition.rejected[0].fallback, 'look');

  f0.clearOverlays();
  f0.animate(1.0, 'idle', { overlays: [{ key: 'hop', phase: 'hold', u: 0.5, weight: 1 }] });
  assert.equal(f0.motionState.composition.rejected[0].reason, 'missing_landing');
  assert.equal(f0.motionState.composition.rejected[0].fallback, ex.fallbacks.missing_landing);

  const sampleHop = (phase, u) => {
    f0.clearOverlays();
    f0.animate(1.0, 'idle', { overlays: [{ key: 'hop', phase, u, weight: 1, landing: [0, 0, 0.4], grounded: true }] });
    assert.equal(f0.motionState.composition.applied[0].key, 'hop');
    assert.equal(f0.motionState.composition.applied[0].phase, phase);
    assertRootUnchanged(f0, rootPos);
    return snapJoints(f0);
  };
  const hopEnter = sampleHop('enter', 0.5);
  const hopHold = sampleHop('hold', 0.2);
  const hopExit = sampleHop('exit', 0.5);
  assert.ok(changedJoints(idlePose, hopEnter).includes('leg_BL_upper'));
  assert.ok(changedJoints(hopEnter, hopHold).some((n) => n.startsWith('leg_B')));
  assert.ok(changedJoints(hopHold, hopExit).some((n) => n.startsWith('leg_B')));

  // After setBodyBinding, WP-21U2 separates verified composite bilateral chains from
  // per-side linear chains: verify hop resolves ok and drives real hind-leg joint output.
  const wrappedEntry = { ...entry, creatureFamily: { version: 1, id: 'frog', ranks: ['adult'], forms: ['base'] } };
  const resolved = compiledBindings.resolve({ entry: wrappedEntry, variant: {}, nodes: Object.values(f0.joints) });
  assert.ok(resolved.gaps.some((g) => g.scope === 'socket' && g.target === 'back.high' && g.reason === 'missing_bone'));
  f0.setBodyBinding(resolved);

  const postBindHop = f0.resolveAction('hop', { landing: [0, 0, 0.4], grounded: true });
  assert.equal(postBindHop.ok, true);
  assert.deepEqual(postBindHop.channels, ['head', 'torso', 'legs']);
  assert.ok(f0.capabilities.chains.legs.length >= 6);

  const boundEnter = sampleHop('enter', 0.5);
  const boundHold = sampleHop('hold', 0.45);
  const boundExit = sampleHop('exit', 0.5);
  assert.ok(changedJoints(idlePose, boundEnter).includes('leg_BL_upper'));
  assert.ok(changedJoints(boundEnter, boundHold).some((n) => n.startsWith('leg_B')));
  assert.ok(changedJoints(boundHold, boundExit).some((n) => n.startsWith('leg_B')));

  // Clone survives raw handle disposal.
  const clone = f0.bindMotion(null, undefined, 'frog_clone_a');
  t.after(() => clone.dispose());
  f0.dispose();
  assert.equal(f0.disposed, true);
  assert.equal(f0.animate(2.0, 'idle'), false);
  assert.equal(clone.update(2.0, 'idle'), true);
});

test('OralSculpt reversed-call guard, condyle clamping, and rig jointLimits diagnostics match Skill 04 and Skill 11', (t) => {
  const narrowProfile = () => [10, 1, 1];
  const mouth = oralSculpt(narrowProfile, {
    hinge: [0, 10, 5],
    back: 6,
    tip: 12,
    lip: () => 10,
    voxelSize: 0.006,
  });
  const fakeLoft = () => {};
  assert.equal(mouth.upper(fakeLoft), null);
  assert.equal(mouth.lower(fakeLoft), null);
  assert.equal(mouth.meta.reversedCalls.length, 2);

  const report = mouth.condyle({ rod: () => {} });
  assert.equal(report.ok, false);
  assert.equal(report.placed, false);
  assert.equal(report.reason, 'section_too_narrow');

  const h = buildMiniRig({
    limits: { head: { rx: [-0.2, 0.2], ry: [-0.3, 0.3], rz: [-0.1, 0.1] } },
    jointLimits: { head: { rx: [-0.4, 0.1], ry: [-0.1, 0.5], rz: [-0.2, 0.2] } },
  });
  t.after(() => h.dispose());
  assert.ok(h.limitsDiagnostics.some((d) => d.reason === 'legacy_joint_limits_alias'));
  assert.ok(h.limitsDiagnostics.some((d) => d.reason === 'conflicting_joint_limits'));
  assert.deepEqual(h.joints.head.limits.rx, [-0.2, 0.1]);
  assert.deepEqual(h.joints.head.limits.ry, [-0.1, 0.3]);
  assert.deepEqual(h.joints.head.limits.rz, [-0.1, 0.1]);
});

test('All 5 skill docs cancel local visual review, state asset lock and cloud vision, and pass hygiene checks', () => {
  for (const relPath of SKILL_FILES) {
    const content = readRepoFile(relPath);
    assert.equal(SPACED_MIDDLE_DOT.test(content), false, `spaced middle dot found in ${relPath}`);
    assert.equal(EMOJI_PATTERN.test(content), false, `emoji found in ${relPath}`);
    const copyIssues = scanSourceForCopyAndIp(content, relPath);
    assert.deepEqual(copyIssues, [], `copy/IP issues in ${relPath}: ${JSON.stringify(copyIssues)}`);
    assert.equal(content.includes('仍需本地 Hydrogen 审片'), false, `stale local review requirement in ${relPath}`);
    assert.ok(content.includes('识图'), `missing cloud vision rule in ${relPath}`);
    assert.ok(content.includes('AGENTS'), `missing AGENTS reference in ${relPath}`);
  }

  const skill04a = readRepoFile('docs/voxel_v3_skills/04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md');
  assert.ok(skill04a.includes('reversedCalls') && skill04a.includes('condyle') && skill04a.includes('conflicting_joint_limits'));
  assert.ok(skill04a.includes('appendageChains') && skill04a.includes('resolveAppendages') && skill04a.includes('invalid_live_sockets'));

  const skill04b = readRepoFile('docs/voxel_v3_skills/04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md');
  assert.ok(skill04b.includes('<a id="v31"></a>'), '04B must preserve #v31 anchor');
  assert.ok(skill04b.includes('`serpentine`') && skill04b.includes('`floating_ethereal`') && skill04b.includes('`serpentine_aquatic`'));
  assert.ok(skill04b.includes('35') && skill04b.includes('不执行任何实际派发'));

  const skill12 = readRepoFile('docs/voxel_v3_skills/12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md');
  assert.ok(skill12.includes('draw_bow') && skill12.includes('guard_shield') && skill12.includes('pseudo_socket_parent'));
  assert.ok(skill12.includes('readSocketBindings') && skill12.includes('invalid_live_sockets'));
  assert.ok(skill12.includes('asset-viewer.html') || skill12.includes('material-lab.html'));
  assert.ok(skill12.includes('不执行任何实际派发') && !skill12.includes('52 件待派生物'));

  const skill17 = readRepoFile('docs/voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md');
  assert.ok(skill17.includes('ExpansionLooks') && skill17.includes('460') && skill17.includes('snow_leopard'));
  assert.ok(skill17.includes('35') && skill17.includes('337') && !skill17.includes('52 件待派生物'));
  assert.ok(skill17.includes('readSocketBindings') && skill17.includes('resolveAppendages'));
  assert.ok(skill17.includes('8a6f5ff349ef9ac21b4b8d3dd8967e473a73d1d21d3c676f0367ee154ad743c1'));
  assert.ok(skill17.includes('不执行任何实际派发'));

  assert.ok(skill11.includes('set(manifest_ids) == set(assigned_wave_ids)'));
  assert.ok(skill11.includes('35') && skill11.includes('337') && !skill11.includes('52 件待派生物'));
  assert.ok(skill11.includes('readSocketBindings') && skill11.includes('resolveAppendages') && skill11.includes('getProvenLegacyWrappers'));
  assert.ok(skill11.includes('invalid_live_sockets') && skill11.includes('appendageChains'));
  assert.ok(skill11.includes('8a6f5ff349ef9ac21b4b8d3dd8967e473a73d1d21d3c676f0367ee154ad743c1'));
  assert.ok(skill11.includes('不执行任何实际派发'));
});
