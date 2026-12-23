import slotMapping from '../../../data/characters/slot_mapping.json' with { type: 'json' };
import { auditHeroPose } from './HeroCollision.js';
import { assertHeroDescriptor } from './HeroDescriptor.js';

export { auditHeroPose, heroDrapeOffset, solveHeroDrape } from './HeroCollision.js';

const DIRECTIONS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const PROTECTED_REGIONS = new Set(['HEAD', 'NECK', 'HAND_L', 'HAND_R', 'INNER_SHELL', 'NECKLINE']);
const EPSILON = 1e-9;
const key = (x, y, z) => `${x},${y},${z}`;
const columnKey = (x, z) => `${x},${z}`;
const protectedRegion = region => PROTECTED_REGIONS.has(region) || region.startsWith('SEAM_');
const cellLevel = cell => cell.y + (cell.dy ?? 0);

function fitError(code, message) {
  return Object.assign(new Error(message), { code });
}

function occupiedColumn(columns, cell) {
  const column = columns.get(columnKey(cell.x, cell.z));
  if (!column) return undefined;
  const level = cellLevel(cell);
  return column.get(Math.floor(level))?.find(other => Math.abs(cellLevel(other) - level) < 1 - EPSILON) ??
    column.get(Math.floor(level) - 1)?.find(other => Math.abs(cellLevel(other) - level) < 1 - EPSILON) ??
    column.get(Math.floor(level) + 1)?.find(other => Math.abs(cellLevel(other) - level) < 1 - EPSILON);
}

function insertColumn(columns, cell) {
  const id = columnKey(cell.x, cell.z);
  let column = columns.get(id);
  if (!column) {
    column = new Map();
    columns.set(id, column);
  }
  const level = Math.floor(cellLevel(cell));
  const bucket = column.get(level);
  if (bucket) bucket.push(cell);
  else column.set(level, [cell]);
}

function exposedFaceCovered(cell, direction, bodyKeys, shell, maxSteps) {
  const [dx, dy, dz] = direction;
  for (let step = 1; step <= maxSteps; step++) {
    const at = key(cell.x + step * dx, cell.y + step * dy, cell.z + step * dz);
    if (bodyKeys.has(at)) return step === 1;
    if (shell.has(at)) return shell.get(at) === cell.bone;
  }
  return false;
}

function closedShell(target, blockers, margin) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const { x, y, z } of target) [x, y, z].forEach((coordinate, i) => {
    min[i] = Math.min(min[i], coordinate - margin);
    max[i] = Math.max(max[i], coordinate + margin);
  });
  const [width, height, depth] = max.map((last, i) => last - min[i] + 1);
  const plane = width * height;
  const volume = plane * depth;
  const board = new Uint8Array(volume);
  const location = (x, y, z) => x + y * width + z * plane;
  const cellIndex = ({ x, y, z }) => location(x - min[0], y - min[1], z - min[2]);
  for (const cell of blockers) {
    if (cell.dy || cell.x < min[0] || cell.y < min[1] || cell.z < min[2] ||
      cell.x > max[0] || cell.y > max[1] || cell.z > max[2]) continue;
    board[cellIndex(cell)] = 1;
  }
  for (const cell of target) board[cellIndex(cell)] = 3;

  const queue = new Uint32Array(volume);
  let count = 0;
  const enter = position => {
    if (board[position] === 3) return false;
    if (!board[position]) {
      board[position] = 2;
      queue[count++] = position;
    }
    return true;
  };
  for (let z = 0; z < depth; z++) {
    for (let y = 0; y < height; y++) {
      enter(location(0, y, z));
      enter(location(width - 1, y, z));
    }
    for (let x = 0; x < width; x++) {
      enter(location(x, 0, z));
      enter(location(x, height - 1, z));
    }
  }
  for (let x = 0; x < width; x++) for (let y = 0; y < height; y++) {
    enter(location(x, y, 0));
    enter(location(x, y, depth - 1));
  }
  for (let at = 0; at < count; at++) {
    const position = queue[at];
    const x = position % width;
    const y = Math.floor(position / width) % height;
    const z = Math.floor(position / plane);
    if ((x > 0 && !enter(position - 1)) || (x < width - 1 && !enter(position + 1)) ||
      (y > 0 && !enter(position - width)) || (y < height - 1 && !enter(position + width)) ||
      (z > 0 && !enter(position - plane)) || (z < depth - 1 && !enter(position + plane))) return false;
  }
  return true;
}

function cellsByBone(cells) {
  const groups = new Map();
  for (const cell of cells) {
    const group = groups.get(cell.bone);
    if (group) group.push(cell);
    else groups.set(cell.bone, [cell]);
  }
  return groups;
}

function proveCoverage(garment, cells, bodyCells, bodyByRegion, bodyKeys, voxelSizeM) {
  const rigidCells = cells.filter(cell => !cell.cloth && !cell.dy);
  const shell = new Map(rigidCells.map(cell => [key(cell.x, cell.y, cell.z), cell.bone]));
  const maxSteps = Math.floor(slotMapping.shellLayers[garment.layer].maxClearanceM / voxelSizeM + EPSILON) + 2;
  const proven = [];
  const failed = [];
  for (const region of garment.occludesBodyRegions) {
    const target = bodyByRegion.get(region);
    const inside = !protectedRegion(region) && target?.length && target.every(cell => !cell.dy &&
      DIRECTIONS.every(direction => exposedFaceCovered(cell, direction, bodyKeys, shell, maxSteps))) &&
      [...cellsByBone(target)].every(([bone, boneTarget]) => closedShell(boneTarget, [
        ...bodyCells.filter(cell => cell.bone === bone),
        ...rigidCells.filter(cell => cell.bone === bone),
      ], maxSteps + 1));
    if (inside) proven.push(region);
    else failed.push({ garmentId: garment.id, region });
  }
  return { proven, failed };
}

function socketTransform(garment, cage) {
  if (!garment.fit) return null;
  const { referencePositionM, referenceHeightM, socketId } = garment.fit;
  const target = cage.sockets.find(socket => socket.id === socketId);
  if (!target) throw fitError('MISSING_SOCKET', `${garment.id} requires ${socketId}`);
  const scale = cage.heightM / referenceHeightM;
  return {
    scale,
    socketId,
    offset: target.position.map((position, axis) => (position - scale * referencePositionM[axis]) / cage.voxelSizeMeters),
  };
}

function cellRange(level, scale, offset) {
  const min = level * scale + offset;
  const max = min + scale;
  const first = Math.ceil(min - 0.5 - EPSILON);
  const end = Math.ceil(max - 0.5 - EPSILON);
  return [first, end];
}

function sourceCells(garment, transform) {
  const cells = [];
  const unchanged = !transform || (Math.abs(transform.scale - 1) < EPSILON &&
    transform.offset.every(offset => Math.abs(offset) < EPSILON));
  const resampled = new Set();
  for (const { bone, voxels } of garment.wearableParts) {
    for (const source of voxels) {
      const cell = { ...source, bone, garmentId: garment.id };
      if (unchanged) {
        cells.push(cell);
        continue;
      }
      const { scale, offset } = transform;
      const [x0, x1] = cellRange(cell.x, scale, offset[0]);
      const [y0, y1] = cellRange(cellLevel(cell), scale, offset[1]);
      const [z0, z1] = cellRange(cell.z, scale, offset[2]);
      for (let x = x0; x < x1; x++) {
        for (let y = y0; y < y1; y++) {
          for (let z = z0; z < z1; z++) {
            const id = key(x, y, z);
            if (resampled.has(id)) continue;
            resampled.add(id);
            const fitted = { ...cell, x, y, z };
            delete fitted.dy;
            cells.push(fitted);
          }
        }
      }
    }
  }
  return cells;
}

function prepareDescriptors(body, garments) {
  const ids = new Set();
  const slots = new Set();
  const traits = new Set(body.raceTraits ?? []);
  return garments.map(garment => {
    assertHeroDescriptor(garment, body.cage);
    if (ids.has(garment.id)) throw fitError('DUPLICATE_GARMENT', `Duplicate garment ${garment.id}`);
    ids.add(garment.id);
    const slotIds = garment.mountSlot === 'footwear' ? ['foot.L', 'foot.R'] : [garment.mountSlot];
    for (const slot of slotIds) {
      const exclusiveGroup = slotMapping.mountSlots[slot]?.exclusiveGroup ?? slot;
      if (slots.has(exclusiveGroup)) throw fitError('EXCLUSIVE_SLOT', `Mount slot ${slot} is already occupied`);
      slots.add(exclusiveGroup);
    }
    const unavailable = (garment.exclusions ?? []).filter(trait => traits.has(trait) &&
      !garment.accommodations?.includes(trait));
    if (unavailable.length) {
      throw fitError('INCOMPATIBLE_TRAIT', `${garment.id} has no accommodation for ${unavailable.join(', ')}`);
    }
    return garment;
  }).sort((a, b) => a.layer - b.layer);
}

function measureDrape(garment, cells, voxelSizeM) {
  if (!garment.clothPanel) return null;
  let pinYM = -Infinity;
  let hemYM = Infinity;
  let bone;
  for (const cell of cells) {
    if (!cell.cloth) continue;
    bone = cell.bone;
    pinYM = Math.max(pinYM, (cellLevel(cell) + 1) * voxelSizeM);
    hemYM = Math.min(hemYM, cellLevel(cell) * voxelSizeM);
  }
  if (!bone) return null;
  return {
    garmentId: garment.id,
    layer: garment.layer,
    bone,
    pinYM,
    hemYM,
    minClearanceM: garment.clothPanel.minClearanceM,
  };
}

/** Deterministic bind occupancy, with garment conflicts and full-region coverage evidence. */
export function fitHeroOutfit(body, garments, options = {}) {
  const { cage, voxels: bodyCells } = body;
  const voxelSizeM = cage.voxelSizeMeters;
  const ordered = prepareDescriptors(body, garments);
  const auditCoverage = ordered.some(garment => garment.occludesBodyRegions.length > 0);
  const bodyKeys = new Set();
  const bodyByRegion = new Map();
  if (auditCoverage) {
    for (const cell of bodyCells) {
      bodyKeys.add(key(cell.x, cell.y, cell.z));
      let cells = bodyByRegion.get(cell.region);
      if (!cells) {
        cells = [];
        bodyByRegion.set(cell.region, cells);
      }
      cells.push(cell);
    }
  }
  const occluded = new Set();
  const failedOcclusions = [];
  const report = {
    passed: false,
    inputBodyCells: bodyCells.length,
    retainedBodyCells: 0,
    occludedBodyCells: 0,
    inputGarmentCells: 0,
    resampledGarmentCells: 0,
    fittedGarmentCells: 0,
    bindBodyConflicts: 0,
    bindLayerConflicts: 0,
    bindSelfConflicts: 0,
    occludedRegions: [],
    failedOcclusions,
    protectedRegionsIntact: false,
    socketScales: [],
    pieces: [],
    samples: [],
  };
  const byGarment = ordered.map(garment => {
    const transform = socketTransform(garment, cage);
    if (transform) report.socketScales.push({ garmentId: garment.id, ...transform });
    const inputCells = garment.wearableParts.reduce((total, part) => total + part.voxels.length, 0);
    const cells = sourceCells(garment, transform);
    report.inputGarmentCells += inputCells;
    report.resampledGarmentCells += cells.length;
    return { garment, cells, inputCells };
  });

  // Establish the winning rigid shell before deciding which inner regions it really covers.
  const shellColumns = new Map();
  for (const { garment, cells } of byGarment) {
    const owned = [];
    for (const cell of cells) {
      if (occupiedColumn(shellColumns, cell)) continue;
      owned.push(cell);
      insertColumn(shellColumns, cell);
    }
    if (!garment.occludesBodyRegions.length) continue;
    const { proven, failed } = proveCoverage(garment, owned, bodyCells, bodyByRegion, bodyKeys, voxelSizeM);
    for (const region of proven) occluded.add(region);
    failedOcclusions.push(...failed);
  }
  const voxels = bodyCells.filter(cell => !occluded.has(cell.region));
  report.retainedBodyCells = voxels.length;
  report.occludedBodyCells = report.inputBodyCells - report.retainedBodyCells;
  report.occludedRegions = [...occluded];
  report.protectedBodyCells = bodyCells.filter(cell => protectedRegion(cell.region)).length;
  report.retainedProtectedBodyCells = voxels.filter(cell => protectedRegion(cell.region)).length;
  report.protectedRegionsIntact = report.protectedBodyCells === report.retainedProtectedBodyCells;
  const bodyColumns = new Map();
  for (const cell of voxels) insertColumn(bodyColumns, cell);
  const garmentColumns = new Map();
  const drapePanels = [];
  const sampleLimit = options.sampleLimit ?? 12;
  for (const { garment, cells, inputCells } of byGarment) {
    const accepted = [];
    const piece = {
      garmentId: garment.id, inputCells, resampledCells: cells.length, fittedCells: 0,
      bodyConflicts: 0, layerConflicts: 0, selfConflicts: 0,
    };
    for (const cell of cells) {
      const bodyCell = occupiedColumn(bodyColumns, cell);
      const otherGarment = !bodyCell && occupiedColumn(garmentColumns, cell);
      if (bodyCell || otherGarment) {
        const self = otherGarment?.garmentId === garment.id;
        const kind = bodyCell ? 'body' : self ? 'self' : 'layer';
        piece[`${kind}Conflicts`]++;
        if (report.samples.length < sampleLimit) {
          report.samples.push({ kind, cell, against: bodyCell || otherGarment });
        }
        continue;
      }
      insertColumn(garmentColumns, cell);
      accepted.push(cell);
      voxels.push(cell);
    }
    piece.fittedCells = accepted.length;
    report.pieces.push(piece);
    report.fittedGarmentCells += piece.fittedCells;
    report.bindBodyConflicts += piece.bodyConflicts;
    report.bindLayerConflicts += piece.layerConflicts;
    report.bindSelfConflicts += piece.selfConflicts;
    const panel = measureDrape(garment, accepted, voxelSizeM);
    if (panel) drapePanels.push(panel);
  }
  report.passed = !report.bindBodyConflicts && !report.bindLayerConflicts && !report.bindSelfConflicts &&
    !failedOcclusions.length && report.protectedRegionsIntact && report.pieces.every(piece => piece.fittedCells > 0);
  return { cage, voxels, garments: ordered, drapePanels, report };
}

const correctionKey = (garmentId, cell) => garmentId + '|' + key(cell.x, cellLevel(cell), cell.z);

function seamChange(cell, target) {
  return {
    garmentId: cell.garmentId,
    x: cell.x,
    y: cell.y,
    z: cell.z,
    ...(cell.dy ? { dy: cell.dy } : {}),
    bone: target?.bone ?? null,
    region: target?.region ?? null,
  };
}

/** Apply previously measured authoring corrections to the bind grid without running a pose sweep. */
export function applyHeroMotionSeams(garments, corrections) {
  const byId = new Map();
  for (const [id, records] of Object.entries(corrections)) {
    byId.set(id, new Map(records.map(([x, y, z, bone, region, dy]) =>
      [correctionKey(id, { x, y, z, dy }), { bone, region }])));
  }
  return garments.map(garment => {
    const byCell = byId.get(garment.id);
    if (!byCell) return garment;
    const parts = new Map(garment.wearableParts.map(({ bone }) => [bone, []]));
    for (const part of garment.wearableParts) {
      for (const cell of part.voxels) {
        const change = byCell.get(correctionKey(garment.id, cell));
        if (change?.bone === null) continue;
        const bone = change?.bone ?? part.bone;
        if (!parts.has(bone)) parts.set(bone, []);
        parts.get(bone).push(change ? { ...cell, bone, region: change.region } : cell);
      }
    }
    return {
      ...garment,
      wearableParts: [...parts].filter(([, voxels]) => voxels.length > 0).map(([bone, voxels]) => ({ bone, voxels })),
    };
  });
}

function poseEvidence(fitted, poses, toleranceM) {
  return poses.map(({ id, matrices }) => ({
    id, ...auditHeroPose(fitted, matrices, { sampleLimit: Infinity, toleranceM }),
  }));
}

function seamOwnerCandidates(evidence, partsByGarment, parentByBone) {
  const tracks = new Map();
  for (const report of evidence) {
    for (const { cell, against } of report.samples) {
      const parts = partsByGarment.get(cell.garmentId);
      if (cell.cloth || against.garmentId || !parts?.has(against.bone) ||
        cell.bone === against.bone || protectedRegion(cell.region) || protectedRegion(against.region)) continue;
      const srcParent = parentByBone.get(cell.bone);
      const dstParent = parentByBone.get(against.bone);
      if (srcParent !== against.bone && dstParent !== cell.bone &&
        parentByBone.get(srcParent) !== against.bone && parentByBone.get(dstParent) !== cell.bone) continue;
      const id = correctionKey(cell.garmentId, cell);
      let track = tracks.get(id);
      if (!track) {
        track = { cell, targets: new Map() };
        tracks.set(id, track);
      }
      const target = track.targets.get(against.bone) ?? { bone: against.bone, region: against.region, count: 0 };
      target.count++;
      track.targets.set(against.bone, target);
    }
  }
  return [...tracks.values()].map(({ cell, targets }) =>
    seamChange(cell, [...targets.values()].sort((a, b) => b.count - a.count)[0]));
}

function remainingSeamCollisions(evidence) {
  return evidence.flatMap(report => report.samples);
}

function rememberTrim(samples, changes, editableIds) {
  let changed = false;
  for (const { cell, against } of samples) {
    // Keep moving cloth and relieve its rigid obstacle if an intersection remains.
    const trimmed = cell.cloth ? against : cell;
    if (!trimmed.garmentId || trimmed.cloth || !editableIds.has(trimmed.garmentId)) continue;
    const id = correctionKey(trimmed.garmentId, trimmed);
    if (changes.get(id)?.bone === null) continue;
    changes.set(id, seamChange(trimmed));
    changed = true;
  }
  return changed;
}

function trimSeamFragments(garments, changes) {
  const trimmedIds = new Set([...changes.values()].filter(change => change.bone === null).map(change => change.garmentId));
  for (const { id, wearableParts } of garments) {
    if (!trimmedIds.has(id)) continue;
    const original = new Map(wearableParts.flatMap(({ voxels }) =>
      voxels.map(cell => [correctionKey(id, cell), cell])));
    for (const [position, cell] of original) {
      if (cell.cloth || changes.get(position)?.bone === null) continue;
      const neighbors = DIRECTIONS.map(([dx, dy, dz]) =>
        id + '|' + key(cell.x + dx, cellLevel(cell) + dy, cell.z + dz)).filter(neighbor => original.has(neighbor));
      if (neighbors.length && neighbors.every(neighbor => changes.get(neighbor)?.bone === null)) {
        changes.set(position, seamChange({ ...cell, garmentId: id }));
      }
    }
  }
}

function summarizePoseEvidence(evidence) {
  return evidence.map(({ samples, ...report }) => report);
}

function groupSeamCorrections(changes) {
  const grouped = Object.create(null);
  for (const { garmentId, x, y, z, dy, bone, region } of changes) {
    (grouped[garmentId] ??= []).push(dy ? [x, y, z, bone, region, dy] : [x, y, z, bone, region]);
  }
  return grouped;
}

/**
 * Author a joint seam against actual pose envelopes. Rebind only touching cells to
 * a nearby existing garment bone, test that ownership, then trim the remaining
 * rigid seam contacts. Output changes describe the source grid for both runtimes.
 */
export function bakeHeroMotionSeams(body, garments, poses, {
  editableGarmentIds = garments.map(g => g.id), toleranceM = 0,
} = {}) {
  const originalFit = fitHeroOutfit(body, garments);
  if (!originalFit.report.passed) throw fitError('INVALID_SEAM_SOURCE', 'Motion fitting needs a clean bind fit');
  if (originalFit.report.socketScales.some(({ scale, offset }) =>
    Math.abs(scale - 1) >= EPSILON || offset.some(value => Math.abs(value) >= EPSILON))) {
    throw fitError('INVALID_SEAM_SOURCE', 'Bake the seams in the authored reference cage before socket scaling');
  }
  const editableIds = new Set(editableGarmentIds);
  const existingParts = new Map(garments.filter(garment => editableIds.has(garment.id))
    .map(garment => [garment.id, new Set(garment.wearableParts.map(part => part.bone))]));
  const parentByBone = new Map(body.cage.bones.map(({ id, parent }) => [id, parent]));
  const before = poseEvidence(originalFit, poses, toleranceM);
  const tentative = seamOwnerCandidates(before, existingParts, parentByBone);
  const corrections = new Map(tentative.map(change => [correctionKey(change.garmentId, change), change]));
  const applyChanges = () => applyHeroMotionSeams(garments, groupSeamCorrections(corrections.values()));
  if (corrections.size) {
    const trial = fitHeroOutfit(body, applyChanges());
    if (!trial.report.passed) corrections.clear();
    else {
      for (const { cell, against } of remainingSeamCollisions(poseEvidence(trial, poses, toleranceM))) {
        corrections.delete(correctionKey(cell.garmentId, cell));
        if (against.garmentId) corrections.delete(correctionKey(against.garmentId, against));
      }
    }
  }
  const rebound = corrections.size ? poseEvidence(
    fitHeroOutfit(body, applyChanges()), poses, toleranceM) : before;
  rememberTrim(remainingSeamCollisions(rebound), corrections, editableIds);
  trimSeamFragments(garments, corrections);
  let corrected = applyChanges();
  let after = poseEvidence(fitHeroOutfit(body, corrected), poses, toleranceM);
  while (rememberTrim(remainingSeamCollisions(after), corrections, editableIds)) {
    trimSeamFragments(garments, corrections);
    corrected = applyChanges();
    after = poseEvidence(fitHeroOutfit(body, corrected), poses, toleranceM);
  }
  return {
    garments: corrected,
    corrections: groupSeamCorrections(corrections.values()),
    before: summarizePoseEvidence(before),
    after: summarizePoseEvidence(after),
  };
}

/** Cross-engine FNV-1a over the final occupancy and per-cell bindings in fit traversal order. */
export function occupancyHash(voxels) {
  const utf8 = new TextEncoder();
  let hash = 0x811c9dc5;
  for (const cell of voxels) {
    const fields = [
      cell.x, cell.y, cell.z, Math.round((cell.dy ?? 0) * 1e6), cell.bone, cell.region,
      cell.garmentId ?? '', cell.color, cell.material, Number(Boolean(cell.cloth)), Number(Boolean(cell.hair)),
    ];
    for (const byte of utf8.encode(`${fields.join(',')}\n`)) {
      hash = Math.imul(hash ^ byte, 0x01000193);
    }
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}
