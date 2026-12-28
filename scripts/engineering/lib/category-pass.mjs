/**
 * Validate a measured delivery receipt. Only the intake gate can establish that
 * the receipt describes the actual shipped mesh. The review verdict belongs to
 * the independent reviewer; validating images does not confer art approval.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeSha256Hex, decodePngBufferToRgba } from '../../art/atlas/software-ortho-baker.mjs';
import { validateExpressionSpec } from '../../../src/content/packs/shared/FacialExpressionContract.js';
import { auditSemanticHistogram } from './semantic-coverage.mjs';
import { computeRelativeLuminance } from './category-standard-checks.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const policy = read('data/asset_standards/pass_and_dropin.v1.json');
const registry = read(policy.registry);
const species = read('data/asset_standards/creatures.v1.json');
const architecture = read('data/asset_standards/buildings.v1.json');
const humanRig = read('data/asset_standards/humanoids.v1.json').rigAndMaskContract;
const weather = read('data/asset_standards/surfaces.v1.json').weatherCurtainContract;
const slots = read('data/characters/slot_mapping.json');
const races = read('data/characters/race_appearance_profiles.json').races;
const hair = new Set(slots.hairVsHeadwearPolicy.misfiledWave8bHairIds);
let catalog;
function desktopCatalog() {
  catalog ??= new Map(read(policy.catalog).entries.map(e => [e.id, e]));
  return catalog;
}

const array = v => Array.isArray(v) ? v : [];
const name = v => typeof v === 'string' && v.trim().length > 0;
const count = v => Number.isSafeInteger(v) && v > 0;
const range = (x, low, high) => Number.isFinite(x) && low <= x && x <= high;
const positive = v => Number.isFinite(v) && v > 0;
const vec = (v, n = 3) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);
const box = b => vec(b?.min) && vec(b?.max) && b.min.every((x, i) => x < b.max[i]);
const inside = (p, b) => vec(p) && box(b) && p.every((v, i) => range(v, b.min[i], b.max[i]));
const list = (items, keys) => Array.isArray(items) && items.every(name) &&
  new Set(items).size === items.length && keys.every(k => items.includes(k));
const check = (errors, ok, message) => { if (!ok) errors.push(message); };
const uniqueIds = items => list(array(items).map(v => v?.id), []);

export function validateCategoryPassPolicy() {
  const errors = [];
  const expected = new Set([...desktopCatalog().values()].map(e => e.category));
  for (const k of ['races_classes', 'hair', 'ui_icon']) expected.add(k);
  for (const k of expected) {
    const rule = policy.categories[k];
    check(errors, name(policy.consumers?.[k]), k + ': missing drop-in consumer');
    check(errors, rule && rule.checks.length && (k === 'ui_icon'
      ? rule.derivative === 'sourceEntryId' : Object.hasOwn(registry.categories, rule.acCategory)), k + ': missing pass policy');
  }
  check(errors, Object.keys(policy.categories).length === expected.size, 'unexpected pass policy categories');
  check(errors, Object.keys(policy.consumers ?? {}).length === expected.size, 'unexpected drop-in categories');
  return { ok: !errors.length, errors, categories: [...expected] };
}

// Resolve only explicit IDs. In particular, the catalog still files playable
// bodies under creature and 16 hairstyles under garment.
export function passCategoryFor(entry) {
  if (Object.hasOwn(races, entry.id)) return 'races_classes';
  if (hair.has(entry.id)) return 'hair';
  return entry.category;
}

function verifyReview(entry, evidenceRoot, errors) {
  const r = entry.review;
  check(errors, name(entry.author) && name(r?.reviewer) && r.reviewer.trim().toLowerCase() !== entry.author.trim().toLowerCase() &&
    r.verdict === 'pass' && r.entryId === entry.id, 'review: named independent pass for this entry required');
  if (entry.sourceSha256 !== undefined) {
    check(errors, /^[a-f0-9]{64}$/.test(entry.sourceSha256) && r?.sourceSha256 === entry.sourceSha256,
      'review: stale source digest');
  }
  if (entry.category === 'narrative' && entry.metrics === undefined) return;
  const icon = entry.category === 'ui_icon';
  const keys = icon ? policy.iconSizes.map(String) : policy.reviewViews;
  const seen = new Set();
  for (const key of keys) {
    try {
      const proof = r?.views?.[key];
      if (!name(proof?.path) || path.isAbsolute(proof.path) || !proof.path.endsWith('.png')) {
        throw new Error('relative PNG path required');
      }
      const dir = fs.realpathSync(evidenceRoot);
      const file = fs.realpathSync(path.resolve(dir, proof.path));
      const rel = path.relative(dir, file);
      if (rel.startsWith('..' + path.sep) || path.isAbsolute(rel) || !fs.statSync(file).isFile()) throw new Error('outside evidence root');
      const bytes = fs.readFileSync(file);
      if (computeSha256Hex(bytes) !== proof.sha256) throw new Error('SHA-256 mismatch');
      const { width, height, rgba } = decodePngBufferToRgba(bytes);
      if (icon ? width !== +key || height !== +key : Math.min(width, height) < 128) throw new Error('invalid dimensions');
      const colors = new Set();
      let visible = 0;
      let clipped = false;
      for (let i = 0; i < rgba.length; i += 4) {
        if (!rgba[i + 3]) {
          rgba[i] = rgba[i + 1] = rgba[i + 2] = 0;
          continue;
        }
        visible++;
        if (colors.size < 8) colors.add((rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2]);
        const index = i / 4;
        if (index % width === 0 || index % width === width - 1 ||
          index < width || index >= (height - 1) * width) clipped = true;
      }
      if (visible < width * height * 0.01 || colors.size < 4) throw new Error('empty or flat image');
      if (icon && clipped) throw new Error('missing transparent margin');
      const digest = computeSha256Hex(rgba);
      if (seen.has(digest)) throw new Error('duplicate pixels');
      seen.add(digest);
    } catch (err) {
      errors.push('review.views.' + key + ': ' + err.message);
    }
  }
}

function checkGeometry(e, rule, standard, errors) {
  const m = e.metrics || {};
  const maxVS = Math.min(standard.maxVoxelSizeMeters ?? Infinity, rule.maxVoxelSizeMeters ?? Infinity);
  const vs = m.voxelSizeMeters;
  check(errors, range(vs, standard.minVoxelSizeMeters ?? 0.005, maxVS + 1e-6) &&
    (!rule.exactVoxelSizeMeters || Math.abs(vs - rule.exactVoxelSizeMeters) <= 1e-6), 'metrics.voxelSizeMeters: out of range');
  check(errors, vec(m.grid) && m.grid.every((v, i) => count(v) && v >= (standard.minGrid?.[i] ?? 1)), 'metrics.grid: below minimum');
  check(errors, count(m.voxelCount) && vec(m.grid) && m.voxelCount <= m.grid.reduce((a, b) => a * b),
    'metrics.voxelCount: invalid occupancy');
  check(errors, count(m.visibleBaseColors) && m.visibleBaseColors <= m.voxelCount && m.visibleBaseColors <= m.lods?.[0]?.vertices &&
    m.visibleBaseColors >= Math.max(standard.minVisibleBaseColors ?? 1, rule.minVisibleBaseColors ?? 1), 'metrics.visibleBaseColors');
  const budget = Math.min(policy.maxVerticesLod0, rule.maxVerticesLod0 ?? Infinity, standard.maxVerticesLod0);
  check(errors, array(m.lods).length === policy.lodLevels.length, 'metrics.lods: LOD0, LOD1 and LOD2 required');
  for (const level of policy.lodLevels) {
    const lod = m.lods?.[level];
    check(errors, count(lod?.vertices) && lod.vertices <= budget && lod.vertices <= 24 * m.voxelCount &&
      (!level || lod.vertices < m.lods[level - 1]?.vertices), 'metrics.lods[' + level + '].vertices: invalid budget or no reduction');
    check(errors, count(lod?.drawCalls) && lod.drawCalls <= standard.maxDrawCalls &&
      lod.drawCalls * 3 <= lod.vertices, 'metrics.lods[' + level + '].drawCalls');
  }
  check(errors, m.floatingVoxels === 0 && m.bakedWaterVoxels === 0, 'floating or baked water voxels must be measured zero');
  const coverage = auditSemanticHistogram(m.materials, { entryId: e.id });
  errors.push(...coverage.errors);
  check(errors, coverage.voxelCount === m.voxelCount && coverage.unknownVoxelCount === 0 &&
    coverage.materials.length === array(m.materials).length, 'incomplete or duplicate semantic material coverage');
  return new Set(coverage.materials.map(row => row.semanticKey));
}

// Flood-fill a cropped LOD0 cavity at the open rim. y=0 is the shell bottom.
// Each slice runs from back to front, with '#' solid and '.' empty. Nothing
// below the rim may reach the exterior, even via a bent path.
function checkShell(c, vs, errors) {
  const layers = array(c?.slices);
  const depth = array(layers[0]).length;
  const width = layers[0]?.[0]?.length;
  if (layers.length < 2 || depth < 3 || !count(width) || width < 3 ||
      Math.max(width, depth, layers.length) > 256 ||
      !layers.every(l => Array.isArray(l) && l.length === depth &&
        l.every(s => name(s) && s.length === width && /^[.#]+$/.test(s))) ||
      !vec(c.openingCell) || !c.openingCell.every(Number.isSafeInteger)) {
    errors.push('fluidContainers: missing or invalid LOD0 shell slices/openingCell');
    return;
  }
  const [x, y, z] = c.openingCell;
  if (y !== layers.length - 1 || layers[y]?.[z]?.[x] !== '.') {
    errors.push('fluidContainers: blocked or missing rim opening');
    return;
  }
  const stride = width * depth;
  const stack = [y * stride + z * width + x];
  const seen = new Uint8Array(layers.length * stride);
  let volume = 0;
  while (stack.length) {
    const i = stack.pop();
    if (seen[i]) continue;
    seen[i] = 1;
    const a = i % width, b = Math.floor(i / stride), d = Math.floor(i / width) % depth;
    if (layers[b][d][a] === '#') continue;
    if (!a || !b || !d || a === width - 1 || d === depth - 1) {
      errors.push('fluidContainers: leak in bottom or wall');
      return;
    }
    volume++;
    stack.push(i - 1, i + 1, i - width, i + width, i - stride);
    if (b < y) stack.push(i + stride);
  }
  check(errors, c.capacityLiters <= volume * vs ** 3 * 1000 + 1e-8, 'fluidContainers: capacity exceeds measured cavity');
}

function checkFluids(e, catalogEntry, errors) {
  const containers = array(e.fluidContainers);
  const required = catalogEntry?.hasFluidContainers || e.hasFluidContainers || e.standardId === 'vehicle.vessel' ||
    array(e.atomicSpec?.ports).some(p => p?.type === 'water') ||
    e.features?.includes?.('dry_fluid_container') || ['mug_cup', 'bowl', 'bottle_flask', 'bucket_vessel_prop'].includes(e.subType);
  check(errors, Array.isArray(e.fluidContainers) && uniqueIds(containers) && (!required || containers.length > 0) &&
    e.metrics?.fluidContainerCount === containers.length, 'fluidContainers: required, missing, duplicate or count mismatch');
  for (const c of containers) {
    check(errors, c?.closedShell === true && c.initialMass === 0 && positive(c.capacityLiters) &&
      positive(c.rimHeightM) && box(c.innerBounds) && ['inlet', 'outlet', 'overflow'].every(k => inside(c[k], c.innerBounds)) &&
      c.capacityLiters <= 1000 * c.innerBounds.min.reduce((volume, v, i) => volume * (c.innerBounds.max[i] - v), 1) + 1e-8,
    'fluidContainers: closed dry shell, capacity, bounds and ports required');
    checkShell(c, e.metrics?.voxelSizeMeters, errors);
  }
}

function polygon(points, bounds) {
  if (!box(bounds) || array(points).length < 3 || !points.every(p =>
    vec(p, 2) && range(p[0], bounds.min[0], bounds.max[0]) && range(p[1], bounds.min[2], bounds.max[2]))) return false;
  const cross = ([x, y], [u, v], [a, b]) => (u - x) * (b - y) - (v - y) * (a - x);
  const side = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) <= 0;
  let twiceArea = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    if (a[0] === b[0] && a[1] === b[1]) return false;
    twiceArea += cross([0, 0], a, b);
    for (let j = i + 2; j < points.length; j++) {
      if (i === 0 && j === points.length - 1) continue;
      const c = points[j], d = points[(j + 1) % points.length];
      if ([0, 1].some(k => Math.max(a[k], b[k]) < Math.min(c[k], d[k]) || Math.max(c[k], d[k]) < Math.min(a[k], b[k]))) continue;
      if (side(a, b, c, d) && side(c, d, a, b)) return false;
    }
  }
  return Math.abs(twiceArea) > 1e-8;
}

function checkBuilding(e, materials, errors) {
  const s = e.worldgenSurvey || {}, b = s.boundsM, m = e.metrics || {};
  const small = (desktopCatalog().get(e.id)?.sizeClass ?? e.sizeClass) === 'small';
  const vertices = m.lods?.[0]?.vertices;
  const limits = architecture.standards['building.standard'];
  check(errors, count(vertices) && vertices >= (small ? limits.minVerticesSmallLod0 : limits.minVerticesStandardLod0) &&
    (!small || vertices <= policy.categories.building.maxVerticesSmallLod0), 'building: LOD0 detail or budget');
  check(errors, count(m.uniqueColors) && m.uniqueColors >= limits.minBakedUniqueColors && m.uniqueColors <= vertices &&
    count(m.reliefVoxels) && count(m.paintedVoxels) && m.reliefVoxels <= m.voxelCount &&
    m.paintedVoxels <= m.voxelCount && m.flatFacadeCount === 0, 'building: relief, paint and baked colors');
  check(errors, box(b) && range(s.floorYM, b.min[1], b.max[1]) && array(s.bearingLoopsXZ).length &&
    s.bearingLoopsXZ.every(loop => polygon(loop, b)) && Array.isArray(s.voidLoopsXZ) &&
    s.voidLoopsXZ.every(loop => polygon(loop, b)), 'building: bearing loops, voids, floor and bounds');
  for (const key of ['supports', 'belowGrade', 'overhangs']) {
    const parts = array(s[key]);
    check(errors, Array.isArray(s[key]) && uniqueIds(parts) && (key !== 'supports' || parts.length) &&
      parts.every(p => polygon(p.polygonXZ, b) && range(p.minY, b.min[1], b.max[1]) &&
        range(p.maxY, b.min[1], b.max[1]) && p.minY < p.maxY &&
        (key === 'overhangs' ? positive(p.projectionM) && p.projectionM <= Math.max(
          ...[0, 1].map(i => Math.max(...p.polygonXZ.map(v => v[i])) - Math.min(...p.polygonXZ.map(v => v[i]))))
          : key === 'supports' ? p.minY <= s.floorYM && p.maxY >= s.floorYM && p.groundGapM === 0
            : p.maxY <= s.floorYM)), 'building: invalid ' + key);
  }
  check(errors, m.overhangCount === array(s.overhangs).length && m.unaccountedOverhangs === 0 &&
    m.unsupportedVoxels === 0 && positive(m.bearingContactAreaM2), 'building: support/overhang measurements');
  check(errors, array(s.entries).some(p => p?.primary === true) && uniqueIds(s.entries) &&
    s.entries.every(p => inside(p.thresholdM, b) && range(p.widthM, 1.25, Infinity) &&
      range(p.heightM, 2.25, Infinity) && vec(p.normalXZ, 2) && Math.abs(Math.hypot(...p.normalXZ) - 1) < 1e-5 &&
      p.blockedVoxels === 0), 'building: accessible primary entry and clear openings');
  check(errors, count(m.storeys) && range(m.storyHeightM, 3, Infinity) && range(m.ceilingHeightM, 2.6, Infinity) &&
    m.levelsDisconnected === 0 && (m.storeys === 1 || (count(m.stairSteps) && m.stairSteps >= 12 &&
    range(m.stairWidthM, .9, Infinity) && positive(m.riserM) && m.riserM <= .21 && range(m.treadM, .24, Infinity) &&
    range(m.headroomM, 2, Infinity))), 'building: story and stair clearance');
  check(errors, count(m.windowCount) && materials.has('glass') && array(s.warmWindows).length > 0 &&
    uniqueIds(s.warmWindows) && s.warmWindows.length <= m.windowCount &&
    s.warmWindows.every(w => inside(w.centerM, b) && positive(w.widthM) && positive(w.heightM) &&
      range(w.recessM, .01, Infinity) && name(w.emissivePartId) && w.emissivePartId !== w.id &&
      w.blockedVoxels === 0 && w.unlitEmission === 0 && positive(w.litEmission)), 'building: separate switchable warm windows');
}

function checkEyes(e, materials, errors) {
  const a = e.anatomy || {};
  const eyes = array(e.eyeSockets);
  const spec = species.optionBEyeContract;
  if (spec.honestlyEyelessEntryIds.includes(e.id)) {
    check(errors, Array.isArray(e.eyeSockets) && !eyes.length && name(a.eyelessReason) &&
      !materials.has('eye_cornea') && !materials.has('eye_luminous'), 'eyeless: missing reason or spurious eye');
    return;
  }
  const human = e.category === 'races_classes';
  const facing = human ? 'forward' : species.realWorldSpeciesScales[a.species]?.eyeFacing;
  const exposed = eyes.reduce((n, eye) => n + eye?.exposedCorneaVoxels, 0);
  const corneaCount = array(e.metrics?.materials)
    .filter(row => row.material === 'eye_cornea' || (!human && row.material === 'eye_luminous'))
    .reduce((sum, row) => sum + (Number(row.voxelCount) || 0), 0);
  const hasStyleAEyes = materials.has('eye_cornea') && materials.has('eyelid_skin');
  const hasStyleBEyes = !human && materials.has('eye_luminous');
  check(errors, (hasStyleAEyes || hasStyleBEyes) && eyes.length >= 2 && exposed <= corneaCount &&
    uniqueIds(eyes) && new Set(eyes.map(v => array(v?.position).join(','))).size === eyes.length &&
    (!human || eyes.length === 2) && (facing !== 'lateral' || [-1, 1].every(s => eyes.some(v => v.facing?.[0] === s))) &&
    a.buriedEyes === 0 && a.duplicateEyes === 0 &&
    eyes.every(v => vec(v.position) && vec(v.facing) && Math.abs(Math.hypot(...v.facing) - 1) < 1e-5 &&
      (facing === 'lateral' ? Math.abs(v.facing[0]) === 1 : facing !== 'forward' || v.facing[2] > 0) &&
      v.recessDepthV === 1 && v.catchlights === 1 && count(v.exposedCorneaVoxels) &&
      range(computeRelativeLuminance(v.irisHex), spec.irisMinRelativeLuminance, 1) &&
      positive(v.pupilFillRatio) && v.pupilFillRatio <= spec.pupilMaxFillRatio &&
      (!human || (v.widthV === 4 && v.heightV === 2 && v.backingDepthV >= 2 && count(v.backingDepthV)))),
  'eyes: measured Option B sockets, facing, iris, lids and cornea required');
}

function checkLiving(e, materials, errors) {
  const a = e.anatomy || {}, m = e.motion || {};
  const human = e.category === 'races_classes';
  const scale = species.realWorldSpeciesScales[a.species];
  const quad = a.archetype === 'quadruped', bird = a.archetype === 'avian_winged';
  checkEyes(e, materials, errors);
  check(errors, list(a.bones, ['root']) && a.bones.length >= (a.archetype === 'serpentine' ? 7 : 3) &&
    a.detachedParts === 0 && a.jointGaps === 0, 'anatomy: incomplete skeleton or disconnected joints');
  if (human) {
    const height = a.headCrownYM - a.soleYM;
    const ratio = height / (a.headCrownYM - a.chinYM);
    const profile = races[e.id];
    const standardAdult = !profile || profile.parentRaceId === 'human';
    check(errors, [a.soleYM, a.chinYM, a.headCrownYM].every(Number.isFinite) &&
      a.soleYM < a.chinYM && a.chinYM < a.headCrownYM && positive(a.baselineStatureM) &&
      Math.abs(height - a.baselineStatureM) <= e.metrics.voxelSizeMeters / 2 &&
      (standardAdult ? range(ratio, 7.8, 8) : a.rigProfileId === profile.rigProfileId), 'humanoid: same-height anatomy and head ratio');
    check(errors, list(a.bones, [...humanRig.bodyBones, ...humanRig.facialBones]) && list(a.sockets, humanRig.baseSockets) &&
      materials.has('skin_living') && a.closedEyeLeaks === 0 && a.weldedOuterVoxels === 0 &&
      validateExpressionSpec(e.expressionSpec).ok, 'humanoid: AvatarRig, Rev C3 expression, skin or underlayer');
  } else {
    const archetype = {
      'creature.quadruped': 'quadruped', 'creature.quadruped.mount': 'quadruped', 'creature.avian': 'avian_winged',
      'creature.serpentine': 'serpentine', 'creature.floating_ethereal': 'floating_ethereal', 'creature.aquatic': 'aquatic',
    }[e.standardId];
    check(errors, name(a.species) && ['quadruped', 'avian_winged', 'aquatic', 'serpentine', 'floating_ethereal',
      'crustacean_arachnid', 'biped', 'colossal_boss'].includes(a.archetype) && (!archetype || archetype === a.archetype) &&
      (!scale?.withersMeters || quad) && (!scale?.heightMeters || bird) && a.gumBleedVoxels === 0 &&
      a.detachedJawVoxels === 0 && positive(a.lengthMeters) && positive(a.heightMeters), 'anatomy: species, archetype, dimensions or jaw');
    for (const k of ['heightMeters', 'lengthMeters', 'withersMeters', 'bellyToWithersRatio']) {
      if (scale?.[k]) check(errors, range(a[k], ...scale[k]), 'anatomy: species ' + k);
    }
    if (scale?.restPolicy) check(errors, m.restPolicy === scale.restPolicy, 'motion: wrong species rest pose');
    if (bird) check(errors, e.metrics.voxelSizeMeters <= .022 && m.restLegFoldDirection === 'backward_z_fold' &&
      m.feetAheadOfChestFrames === 0 && range(m.restVisibleTibiaRatio, 0, .15) && range(m.idleWingWristDeg, -45, 45) &&
      range(m.preenWingDeg, 10, 180) && range(m.preenHeadDeg, 15, 180) && range(m.flyFlapDeg, 25, 180), 'motion: invalid avian pose');
    if (quad) {
      const phase = m.gallopPhases;
      const offset = i => Math.abs(phase[i] - phase[i + 1]);
      check(errors, count(a.cannonVoxels) && a.cannonVoxels >= (scale?.minCannonVoxels ?? 6) &&
        a.ellipsoidRings === 0 && a.steepNeckSlices === 0 && vec(phase, 4) &&
        phase.every(v => range(v, 0, 1)) && [0, 2].every(i => range(offset(i), .05, .95)),
      'anatomy: cannon width, contour or lockstep gait');
    }
  }
  check(errors, count(m.sampleHz) && m.sampleHz >= 30 && count(m.frames) && m.frames >= m.sampleHz &&
    list(m.actions, human ? ['idle', 'walk', 'raise', 'step'] : bird ? ['idle', 'rest', 'fly', 'preen', 'attack'] :
      quad ? ['idle', 'walk', 'run', 'rest', 'attack'] : ['idle', 'move', 'rest', 'attack']) &&
    count(m.movingBones) && m.movingBones <= array(a.bones).length && m.limitViolations === 0 && m.intersections === 0 &&
    (!(human || quad || bird || a.archetype === 'biped') || (range(m.idleRootDriftM, 0, .003) &&
      range(m.idleLegJitterDeg, 0, 4) && range(m.idleLegVelocityDegSec, 0, 25) && m.kneeSignFlips === 0)),
  'motion: sampled actions, joint limits, contacts and idle stability');
}

function checkWearable(e, evidenceRoot, errors) {
  const w = e.wearable;
  const host = slots.hostSlotMappings[e.hostSlot];
  const standard = registry.categories.garment.hostSlotToStandardId[e.hostSlot];
  const slotMatch = host?.allowedMountSlots?.includes(w?.mountSlot) ||
    (e.hostSlot === 'footwear_shoes' && w?.mountSlot === 'footwear');
  if (!w || w.id !== e.id || w.hostSlot !== e.hostSlot || w.mountSlot === 'hair' || !slotMatch ||
      w.voxelSizeMeters !== e.metrics?.voxelSizeMeters || !host.allowedLayers.includes(w.layer) ||
      (standard !== e.standardId && !(standard === 'garment.lower' && e.standardId === 'garment.lower.split'))) {
    errors.push('wearable: hostSlot, mountSlot, layer or identity mismatch');
    return;
  }
  // Keep headless geometry dependencies out of the registry-only CLI.
  const { checkHeroWearable } = createRequire(import.meta.url)('../check-hero-wearable.mjs');
  const { buildHeroBody } = createRequire(import.meta.url)('../../../src/avatar/hero/HeroBody.js');
  const measured = checkHeroWearable(w, { evidenceRoot, body: buildHeroBody({ ears: e.ears }) });
  if (!measured.ok) errors.push('wearable: ' + measured.errors.join(', '));
  const actual = measured.measurements;
  const rows = array(e.metrics?.materials);
  // The skinned representation retains internal joint faces that the rigid
  // gallery/neutral mesh can share. Both have a real, independent LOD0 budget.
  const fitted = e.metrics.fittedLod0 ?? { ...e.metrics.lods?.[0], visibleBaseColors: e.metrics.visibleBaseColors };
  check(errors, actual && actual.vertexCount === fitted.vertices && actual.drawCalls === fitted.drawCalls &&
    actual.visibleBaseColors === fitted.visibleBaseColors && actual.visibleBaseColors >= policy.categories.garment.minVisibleBaseColors &&
    actual.voxelCount === e.metrics.voxelCount && actual.materialCount === rows.length &&
    actual.materials.every(a => rows.some(r => r.material === a.material && r.voxelCount === a.voxelCount)) &&
    count(actual.boneCount), 'wearable: fitted mesh differs from receipt');
}

function checkSpecific(e, checks, materials, evidenceRoot, errors) {
  const m = e.metrics || {};
  if (checks.includes('architecture')) checkBuilding(e, materials, errors);
  if (checks.includes('motion')) checkLiving(e, materials, errors);
  if (checks.includes('wearable')) checkWearable(e, evidenceRoot, errors);
  if (checks.includes('placement')) check(errors, inside(m.placementM, m.boundsM) &&
    m.supportGapM === 0, 'placement: bounds, anchor or support gap');
  if (checks.includes('interaction')) {
    const ports = e.atomicSpec?.ports;
    check(errors, e.atomicSpec?.version === 1 && array(ports).length && uniqueIds(ports) &&
      ports.every(p => inside(p.contactLocal, m.boundsM)), 'interaction: measured port contacts within bounds');
  }
  if (checks.includes('grip')) check(errors, inside(m.gripM, m.boundsM) && count(m.gripPoseFrames) &&
    m.clippedFrames === 0 && m.gripSlipM === 0, 'grip: weapon placement, clips or slip');
  if (checks.includes('botany')) check(errors, inside(m.rootM, m.boundsM) && m.rootDriftM === 0 &&
    count(m.foliageClusters) && m.foliageClusters >= 2 && m.flatLeafSheets === 0 &&
    m.sphericalCrowns === 0, 'botany: roots and foliage silhouette');
  if (checks.includes('terrain')) check(errors, count(m.groundContacts) && m.ovalDisks === 0 &&
    m.halfCylinderCliffs === 0, 'terrain: missing contacts or primitive shapes');
  if (checks.includes('weather')) check(errors, weather.allowedRuntimeModes.includes(e.weatherProfile?.mode) &&
    name(e.previewAdapter) && range(m.solidFillRatio, 0, weather.maxSolidFillRatio) &&
    positive(m.opacity) && m.opacity <= weather.maxOpacity && positive(m.windResponseM), 'weather: opacity, fill or wind response');
  if (checks.includes('vehicle')) check(errors, count(m.kineticParts) && count(m.sweepSamples) &&
    m.sweepCollisions === 0 && (e.standardId !== 'vehicle.vessel' ||
    (positive(m.walkableDeckM2) && m.hullLeaks === 0 && inside(m.buoyancyCenterM, m.boundsM))),
  'vehicle: moving part sweep or dry hull');
  if (checks.includes('hair')) check(errors, e.mountSlot === 'hair' && e.bone === 'head' &&
    list(e.variants, ['hair.default', 'hair.under_hat', 'hair.under_helmet']) &&
    count(m.headwearPoseFrames) && m.scalpHoles === 0 && m.headwearIntersections === 0,
  'hair: headwear compatibility and independent binding');
}

function evaluate(e, evidenceRoot, errors) {
  if (!name(e?.id) || !/^[a-z0-9][a-z0-9_.-]*$/.test(e.id) || !name(e.category) || !Object.hasOwn(policy.categories, e.category)) {
    errors.push('registered pass category and entry id required');
    return;
  }
  const rule = policy.categories[e.category];
  const prior = desktopCatalog().get(e.id);
  if (e.category === 'ui_icon') {
    check(errors, name(e.sourceEntryId) && desktopCatalog().has(e.sourceEntryId) && e.sourceEntryId === e.id &&
      name(e.resourceKey) && e.projection === 'orthographic' && e.bakedTextCount === 0 && e.bakedOverlayCount === 0 &&
      range(e.yawDeg, 40, 50) && range(e.pitchDeg, 25, 36), 'icon: source entry, orthographic framing and no baked labels');
    verifyReview(e, evidenceRoot, errors);
    return;
  }
  check(errors, !prior || passCategoryFor(prior) === e.category, 'catalog ID/category mismatch');
  check(errors, !prior?.slot || e.category !== 'garment' || prior.slot === e.hostSlot, 'catalog garment slot mismatch');
  const ac = registry.categories[rule.acCategory];
  if (!ac.allowedStandardIds.includes(e.standardId) || (rule.onlyStandardId && rule.onlyStandardId !== e.standardId)) {
    errors.push('standardId: expected an explicit AC31 standard for ' + rule.acCategory);
    return;
  }
  let standard = registry.standards[e.standardId];
  if (e.category === 'narrative') {
    check(errors, name(e.previewAdapter) && name(e.executableState) && e.nonphysicalSystem === 'story_data',
      'narrative: explicit nonphysical story adapter and state required');
    if (e.metrics === undefined) {
      check(errors, !prior?.glbRelPath && e.meshCount === 0 && e.voxelCount === 0 &&
        !e.fluidContainers?.length, 'narrative: zero geometry and review required, preview meshes need full evidence');
      verifyReview(e, evidenceRoot, errors);
      return;
    }
    // A physical preview is reviewed as a prop. It never becomes world geometry.
    standard = registry.standards[rule.previewStandardId];
  }
  const materials = checkGeometry(e, rule, standard, errors);
  if (positive(prior?.voxelSizeM)) check(errors, e.metrics?.voxelSizeMeters <= prior.voxelSizeM + 1e-6,
    'metrics.voxelSizeMeters: coarser than the same catalog entry');
  checkFluids(e, prior, errors);
  checkSpecific(e, rule.checks, materials, evidenceRoot, errors);
  verifyReview(e, evidenceRoot, errors);
}

export function evaluateCategoryPass(entry, { evidenceRoot } = {}) {
  const errors = [];
  try {
    // Accept the very same rows consumed by the AC31 drop-in checker.
    const category = entry?.category === 'humanoid_body' ? 'races_classes'
      : entry?.category === 'appearance_component' && entry.standardId === 'component.hair' ? 'hair' : entry?.category;
    evaluate({ ...entry, category }, evidenceRoot, errors);
  } catch (err) {
    errors.push('invalid pass evidence: ' + err.message);
  }
  return { ok: !errors.length, id: entry?.id, category: entry?.category, standardId: entry?.standardId, errors };
}
