#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import raceProfiles from '../../../data/characters/race_appearance_profiles.json' with { type: 'json' };
import { captureParts } from '../lib/part-capture.mjs';

const root = new URL('../../../', import.meta.url);
const output = new URL('artifacts/round6/wardrobe/species-parts-audit.json', root);
const traceKey = 'dod.wardrobe.species-parts-audit';
const traceExpression = `globalThis[Symbol.for('${traceKey}')]`;
const partsPath = 'src/content/packs/races_classes/modular_parts/';
const sharedAttachment = 'src/avatar/AppearanceComponents.js';
const recipes = {
  c2_rc_race_dawn_aasimar: ['aasimar_parts.js', 'sculptAasimarCelestialHalo', {
    halo: '// Hovering luminous ring',
    shoulder_clasps: '// Shoulder dawn-light filigree clasps',
  }],
  c2_rc_race_cinder_tiefling: ['tiefling_parts.js', 'sculptTieflingTailAndAccents', {
    tail: '// Curved spade-tip tail',
    horn_accents: '// Swept ember horn ridge accents',
  }],
  c2_rc_race_ancient_dragonborn: ['dragonborn_parts.js', 'sculptDragonbornParts', {
    snout: '// 1. Tapered, angled reptilian snout',
    brow_scales: '// 2. Raised beveled draconic brow ridge',
    crest_horns: '// 3. Elongated swept-back ridged draconic horns',
    tail: '// 4. Heavy plated draconic tail',
    dorsal_scales: '// 5. Crisp dorsal scale crest',
  }],
  c2_rc_race_astral_bladekin: ['astral_bladekin_parts.js', 'sculptAstralBladekinParts', {
    brow_crest: '// 1. Clean mirror-symmetric silver diamond/chevron astral brow circlet',
    forearm_runes: '// 2. Crisp luminous cyan astral forearm rune wraps',
  }],
  c2_rc_race_sporelight_myconid_kin: ['myconid_kin_parts.js', 'sculptMyconidGillCapParts', {
    gill_cap: '// 1. Broad velvety mushroom gill-cap dome',
    ear_frills: '// 2. Layered pleated fungal ear frills',
    shoulder_spores: '// 3. Bioluminescent spore collar nodes',
  }],
};
const sourceEvidence = new Map();
const digest = value => createHash('sha256').update(value).digest('hex');
const faces = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const neighbors26 = [];
for (let dx = -1; dx <= 1; dx++) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dz = -1; dz <= 1; dz++) {
      if (dx || dy || dz) neighbors26.push([dx, dy, dz]);
    }
  }
}

function replaceSourceAnchor(source, needle, replacement) {
  assert.equal(source.split(needle).length, 2, `Expected one live source anchor ${needle}`);
  return source.replace(needle, replacement);
}

// Wrap the live ESM entry points in memory. The build, cell arguments, return values,
// assets on disk, and exporter are unchanged. Phase markers include direct grid.set calls.
function installSourceObserver() {
  const sources = new Map();
  for (const [file, fn, markers] of Object.values(recipes)) {
    sources.set(new URL(partsPath + file, root).href, { path: partsPath + file, fn, markers });
  }
  sources.set(new URL(sharedAttachment, root).href, {
    path: sharedAttachment, fn: 'sculptEarHornComponent', markers: {},
  });
  return registerHooks({
    load(url, context, nextLoad) {
      const loaded = nextLoad(url, context);
      const spec = sources.get(url);
      if (!spec) return loaded;

      const original = Buffer.from(loaded.source).toString('utf8');
      const declaration = `export function ${spec.fn}(`;
      const originalFn = 'auditedSculptor';
      let source = replaceSourceAnchor(original, declaration, `function ${originalFn}(`);
      const lines = {};
      for (const [phase, marker] of Object.entries(spec.markers)) {
        lines[phase] = original.slice(0, original.indexOf(marker)).split('\n').length;
        source = replaceSourceAnchor(source, marker, `${traceExpression}?.phase('${phase}');\n  ${marker}`);
      }
      sourceEvidence.set(spec.path, { sha256: digest(original), phaseLines: lines });
      const label = spec.path === sharedAttachment
        ? "'attachment:' + (args[1]?.earHornAttachmentId ?? args[1]?.attachmentId ?? 'human_default')"
        : "'species'";
      source += `\nexport function ${spec.fn}(...args) {
        const trace = ${traceExpression};
        if (!trace) return ${originalFn}(...args);
        return trace.observeGrid(args[0].grid, ${label}, () => ${originalFn}(...args));
      }\n`;
      return { ...loaded, source };
    },
  });
}

function observe(build) {
  const phases = new Map();
  const lastPhase = new Map();
  let activePhase;
  let gridUsed;
  function phase(label) {
    if (!phases.has(label)) phases.set(label, { label, writes: new Map(), nonFiniteCoordinateProbes: 0 });
    activePhase = phases.get(label);
  }
  const trace = {
    phase,
    observeGrid(grid, label, run) {
      assert.ok(!gridUsed || gridUsed === grid, 'Sculptors started using multiple grids');
      gridUsed = grid;
      const previousPhase = activePhase;
      phase(label);
      const descriptors = Object.getOwnPropertyDescriptors(grid);
      const originalSet = grid.set;
      const originalInBounds = grid.inBounds;
      grid.inBounds = function tracedInBounds(x, y, z) {
        if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
          activePhase.nonFiniteCoordinateProbes++;
        }
        return originalInBounds.call(this, x, y, z);
      };
      grid.set = function tracedSet(x, y, z, ...rest) {
        const rounded = [Math.round(x), Math.round(y), Math.round(z)];
        if (!originalInBounds.call(grid, ...rounded)) return originalSet.call(this, x, y, z, ...rest);
        const index = grid._idx(...rounded);
        const before = grid.cells[index];
        const result = originalSet.call(this, x, y, z, ...rest);
        const entry = activePhase.writes.get(index) ?? { before };
        entry.after = grid.cells[index];
        activePhase.writes.set(index, entry);
        lastPhase.set(index, activePhase.label);
        return result;
      };
      try {
        return run();
      } finally {
        for (const key of ['set', 'inBounds']) {
          if (descriptors[key]) Object.defineProperty(grid, key, descriptors[key]);
          else delete grid[key];
        }
        activePhase = previousPhase;
      }
    },
  };

  assert.equal(globalThis[Symbol.for(traceKey)], undefined);
  globalThis[Symbol.for(traceKey)] = trace;
  try {
    return { value: build(), phases, lastPhase, gridUsed };
  } finally {
    delete globalThis[Symbol.for(traceKey)];
  }
}

function coords(grid, index) {
  const plane = grid.dimX * grid.dimZ;
  return [index % grid.dimX, Math.floor(index / plane), Math.floor((index % plane) / grid.dimX)];
}

function centered(grid, [x, y, z]) {
  return [x - Math.floor(grid.dimX / 2), y, z - Math.floor(grid.dimZ / 2)];
}

function materialAt(grid, index) {
  return grid.materialKeys[(grid.cells[index] >>> 24) - 1];
}

function exposeToAir(grid, [x, y, z]) {
  return faces.some(([dx, dy, dz]) => !grid.isSolid(x + dx, y + dy, z + dz));
}

function contacts(grid, cells) {
  const pending = new Set(cells.keys());
  const sizes = [];
  let joinedComponents = 0;
  let externalFaceContacts = 0;
  while (pending.size) {
    const first = pending.values().next().value;
    pending.delete(first);
    const queue = [first];
    let joined = false;
    for (let i = 0; i < queue.length; i++) {
      const [x, y, z] = coords(grid, queue[i]);
      for (const [dx, dy, dz] of neighbors26) {
        const neighbor = [x + dx, y + dy, z + dz];
        if (!grid.isSolid(...neighbor)) continue;
        const index = grid._idx(...neighbor);
        if (cells.has(index)) {
          if (pending.delete(index)) queue.push(index);
        } else {
          joined = true;
          if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) === 1) externalFaceContacts++;
        }
      }
    }
    if (joined) joinedComponents++;
    sizes.push(queue.length);
  }
  return {
    components26: sizes.length,
    largestComponentSizes: sizes.sort((a, b) => b - a).slice(0, 8),
    componentsTouchingOtherCells26: joinedComponents,
    facesAgainstOtherCells: externalFaceContacts,
  };
}

function measureWrites(grid, observation, projection) {
  const surviving = new Map();
  const traits = {};
  for (const [phase, { writes: written, nonFiniteCoordinateProbes }] of observation.phases) {
    if (phase === 'species') {
      assert.equal(written.size + nonFiniteCoordinateProbes, 0, 'Species writes must be attributed to a measured phase');
      continue;
    }
    const cells = new Map();
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    const materials = {};
    const exposedMaterials = {};
    let newCells = 0;
    let replacedCells = 0;
    let sameCells = 0;
    let projectedAddedSurfaceCellsOccupied = 0;
    let addedSurfaceCells = 0;
    for (const [index, { before, after }] of written) {
      if (observation.lastPhase.get(index) !== phase || !after || grid.cells[index] !== after) continue;
      cells.set(index, after);
      const location = coords(grid, index);
      const bind = centered(grid, location);
      for (let axis = 0; axis < 3; axis++) {
        min[axis] = Math.min(min[axis], bind[axis]);
        max[axis] = Math.max(max[axis], bind[axis]);
      }
      const material = materialAt(grid, index);
      materials[material] = (materials[material] ?? 0) + 1;
      if (!before) newCells++;
      else if (before === after) sameCells++;
      else replacedCells++;
      if (!exposeToAir(grid, location)) continue;
      exposedMaterials[material] = (exposedMaterials[material] ?? 0) + 1;
      if (before) continue;
      addedSurfaceCells++;
      if (projection?.isSolid(bind[0] + Math.floor(projection.dimX / 2), bind[1],
          bind[2] + Math.floor(projection.dimZ / 2))) projectedAddedSurfaceCellsOccupied++;
    }
    surviving.set(phase, cells);
    traits[phase] = {
      writtenCells: written.size,
      nonFiniteCoordinateProbes,
      survivingCells: cells.size,
      addedCells: newCells,
      replacedCells,
      sameValueCells: sameCells,
      addedSurfaceCells,
      ...(projection ? { projectedAddedSurfaceCellsOccupied } : {}),
      boundsBindCells: cells.size ? { min, max } : null,
      materials,
      exposedMaterials,
      ...contacts(grid, cells),
    };
  }
  return { traits, surviving };
}

function sceneEvidence(rootNode, craftBuffers) {
  const backing = new Map(craftBuffers.map(buffer => [buffer.positions, buffer.materialKey]));
  const nodes = [];
  let nodeCount = 0;
  function visit(node, parent) {
    nodeCount++;
    const positionAttribute = node.geometry?.attributes?.position;
    if (node === rootNode || positionAttribute || node.buffers?.length ||
        node.type === 'BoneAnchor' || node.name === 'head_module') {
      nodes.push({
        name: rootNode === node && node.name.startsWith('character/') ? 'character' : node.name,
        parent,
        type: node.type,
        localPositionM: node.position ?? null,
        localRotation: node.quaternion ?? node.rotation ?? null,
        localScale: node.scale ?? null,
        materialKey: node.materialKey ?? null,
        vertices: positionAttribute?.count ?? null,
        positionBufferAlias: backing.get(positionAttribute?.array) ?? null,
        bufferRefs: (node.buffers ?? []).map(buffer => backing.get(buffer.positions) ?? null),
        bone: node.bone ?? node.userData?.bone ?? null,
        skinned: Boolean(node.isSkinnedMesh || node.geometry?.attributes?.skinIndex),
      });
    }
    for (const child of node.children ?? []) {
      visit(child, node === rootNode && node.name.startsWith('character/') ? 'character' : node.name);
    }
  }
  visit(rootNode, null);
  return { nodeCount, nodes };
}

function rigEvidence(contracts) {
  const { bones, sockets, extensionAnchors } = contracts;
  return {
    rigVersion: contracts.rigVersion,
    boneIds: Object.keys(bones),
    relatedBones: Object.fromEntries(Object.entries(bones).filter(([id]) => /head|jaw|pelvis|tail|forearm/i.test(id))),
    socketIds: Object.keys(sockets),
    relevantSockets: Object.values(sockets).filter(socket => /head|tail|forearm/.test(socket.id)),
    extensionAnchors,
    expressionCount: Object.keys(contracts.expressionSpec.presets ?? {}).length,
  };
}

function buildStandalone(entry, options, projection) {
  const captured = [];
  let handle;
  try {
    const result = observe(() => {
      handle = entry.buildVisual({
        lod: 0,
        ...options,
        inspectGrid(grid, partName, offset = [0, 0, 0]) {
          captured.push({ grid, partName, offset });
        },
      });
      return handle;
    });
    assert.equal(handle.assetId, entry.id);
    const grid = captured.find(part => part.partName === 'root')?.grid;
    assert.ok(grid && grid === result.gridUsed, 'Trace did not observe the exported root grid');
    const buffers = handle.object3D.buffers;
    const partGraph = captureParts(handle, captured);
    const { traits, surviving } = measureWrites(grid, result, projection);
    const { landmarks } = handle.contracts.bodyCage;
    return {
      surviving,
      rig: rigEvidence(handle.contracts),
      evidence: {
        mode: handle.styleVariant,
        bodyBuildId: handle.contracts.bodyProfile.buildId,
        voxelSizeM: grid.voxelSizeMeters,
        gridDimensions: [grid.dimX, grid.dimY, grid.dimZ],
        landmarksM: {
          pelvisY: landmarks.pelvisY,
          shoulderY: landmarks.shoulderY,
          shoulderHalfWidth: landmarks.shoulderHalfWidth ?? null,
          chinY: landmarks.chinY,
          headCrownY: landmarks.headCrownY,
        },
        vertexCount: handle.stats.vertexCount,
        connectivity: handle.connectivity26,
        boundsM: handle.bounds,
        capture: captured.map(({ partName, offset }) => ({ partName, offset })),
        gridPartGraph: partGraph.parts.filter(part => part.gridRef).map(part => ({
          id: part.id, parent: part.parent, gridRef: part.gridRef, localTRS: part.localTRS,
          origin: part.origin, skinRef: part.skinRef ?? null,
        })),
        partGraphSourceSha256: partGraph.sourceHash,
        declaredPartIds: (handle.parts ?? []).map(part => part.id ?? part.name),
        scene: sceneEvidence(handle.object3D, buffers),
        equippedPieces: handle.contracts.equippedPieces,
        earHornComponent: handle.contracts.components.earHorn ?? null,
        hairstyleId: handle.contracts.components.hair?.hairstyleId ?? null,
        floatingAccentParts: handle.floatingAccentParts ?? [],
        traits,
      },
    };
  } finally {
    handle?.dispose();
  }
}

function buildProjection(adaptRaceAppearance, raceId) {
  const observation = observe(() => adaptRaceAppearance(raceId, {}, 'base_body', { compose: true }));
  const { value } = observation;
  assert.ok(value.ok && value.characterHandle, `${raceId} could not compose: ${value.code}`);
  const handle = value.characterHandle;
  const { traits } = measureWrites(handle.grid, observation);
  return {
    handle,
    evidence: {
      route: value.route,
      mode: value.effectiveLoadout,
      raceId: handle.recipe.raceId,
      bodyBuildId: handle.bodyProfile.buildId,
      earHornComponent: handle.components.earHorn ?? null,
      floatingAccentParts: handle.assetHandle.floatingAccentParts ?? [],
      scene: sceneEvidence(handle.sceneRoot, handle.assetHandle.object3D.buffers),
      traits,
    },
  };
}

function countIntersection(a, b) {
  return [...a.keys()].filter(index => b.has(index)).length;
}

async function main(check) {
  const observer = installSourceObserver();
  try {
    const { adaptRaceAppearance, disposeCharacter } = await import('../../../src/avatar/RaceAppearanceAdapter.js');
    const ids = raceProfiles.raceOrder.filter(id => raceProfiles.races[id].modularity.modularityTier === 'needs_sculpt_split');
    assert.deepEqual([...ids].sort(), Object.keys(recipes).sort());
    const races = {};
    for (const id of ids) {
      const profile = raceProfiles.races[id];
      const { ASSET_ENTRY: entry } = await import(new URL(profile.standaloneModulePath, root));
      assert.equal(entry.id, id);
      const strict = adaptRaceAppearance(id, {}, null, { strictSpeciesFidelity: true });
      const projection = buildProjection(adaptRaceAppearance, id);
      try {
        assert.equal(projection.handle.recipe.raceId, id);
        const base = buildStandalone(entry, { outfitId: 'base_body' }, projection.handle.grid);
        const clothed = buildStandalone(entry, {});
        assert.equal(base.evidence.mode, 'modular_v2_base_body');
        assert.equal(clothed.evidence.mode, 'modular_v2');
        assert.deepEqual(base.rig, clothed.rig);
        assert.equal(base.evidence.bodyBuildId, profile.defaultBuildId);
        assert.equal(clothed.evidence.bodyBuildId, profile.defaultBuildId);
        const record = {
          standalonePath: profile.standaloneModulePath,
          sculptorPath: partsPath + recipes[id][0],
          strictAdapterCode: strict.ok ? null : strict.code,
          strictAdapterRequiredParts: strict.requiresSpeciesSculptModules,
          registryMissingParts: profile.modularity.missingSplitParts,
          rig: base.rig,
          baseBody: base.evidence,
          defaultClothed: clothed.evidence,
          composedBaseBody: projection.evidence,
        };
        if (id === 'c2_rc_race_cinder_tiefling') {
          const earId = 'elf_pointed_01';
          const control = buildStandalone(entry, { outfitId: 'base_body', appearanceRecipe: { earHornAttachmentId: earId } });
          const earKey = `attachment:${earId}`;
          const hornKey = 'attachment:tiefling_swept_horns_01';
          assert.deepEqual(control.evidence.gridDimensions, base.evidence.gridDimensions);
          record.replacementPresetControl = {
            requestedPreset: earId,
            registeredPresets: profile.allowedEarHornAttachmentIds,
            earHornComponent: control.evidence.earHornComponent,
            traits: control.evidence.traits,
            pointedEarCellsOverlappingStockHorns: countIntersection(control.surviving.get(earKey), base.surviving.get(hornKey)),
            pointedEarCellsOverlappingStockHornAccents: countIntersection(control.surviving.get(earKey), base.surviving.get('horn_accents')),
          };
        }
        races[id] = record;
      } finally {
        disposeCharacter(projection.handle);
      }
    }
    const evidence = {
      version: 1,
      method: {
        standalone: 'Exact registered standalone ASSET_ENTRY, LOD 0, default appearance in base_body and default clothed modes',
        projection: 'Local adaptRaceAppearance compose with base_body, LOD 0',
        attribution: 'Last observed sculpt phase write whose packed cell still matches the final grid. Before values are captured at the first write within a phase.',
        contact: '26-neighbor components of each surviving phase. External contact counts cells outside the phase. Surface means at least one of six air faces.',
        comparison: 'Added surface cells are compared to occupied cells on the same centered bind coordinates in the composed base body. Occupancy does not establish feature parity.',
        limits: 'Neutral builds, captured grids and emitted scene graph only. No animation, wearing clearance, or rendered visual approval.',
      },
      sourceEvidence: Object.fromEntries(sourceEvidence),
      races,
    };
    const serialized = JSON.stringify(evidence, null, 2) + '\n';
    if (check) assert.equal(readFileSync(output, 'utf8'), serialized, 'Species parts audit has changed');
    else {
      await mkdir(dirname(fileURLToPath(output)), { recursive: true });
      await writeFile(output, serialized);
    }
    process.stdout.write(`Verified ${ids.length} races in both standalone modes and local composition. SHA-256 ${digest(serialized)}\n`);
  } finally {
    observer.deregister();
  }
}

const { values: { check } } = parseArgs({ options: { check: { type: 'boolean' } } });
await main(check);
