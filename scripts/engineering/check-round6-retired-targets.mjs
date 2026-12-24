#!/usr/bin/env node
// Rebuild just the former exemption targets from their enabled descriptors.
// The old IDs are audit inputs only. No waiver file or historical pack is loaded.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadAssetCatalog } from './lib/asset-catalog.mjs';
import { checkSourceStaticRules } from './lib/category-standard-checks.mjs';
import { detectWrongSlotJacket, extractOccupancy } from './lib/garment-shape-audit.mjs';
import { checkHeroWearable } from './check-hero-wearable.mjs';
import { validateHostSlotContract } from '../export/lib/garment-validation.mjs';
import vehicles from '../../data/asset_standards/vehicles.v1.json' with { type: 'json' };
import humanoids from '../../data/asset_standards/humanoids.v1.json' with { type: 'json' };
import policy from '../../data/asset_standards/pass_and_dropin.v1.json' with { type: 'json' };

const root = fileURLToPath(new URL('../../', import.meta.url));
const output = join(root, 'artifacts/round6/retired-targets.json');
const { values } = parseArgs({ options: { 'write-findings': { type: 'boolean' } } });
const { descriptors } = await loadAssetCatalog();
const catalog = new Map();
for (const { packId, entries } of descriptors) {
  for (const entry of entries) catalog.set(entry.id, { entry, packId });
}

const standard = vehicles.standards['vehicle.vessel'];
const passBudget = Math.min(policy.maxVerticesLod0, policy.categories.vessel.maxVerticesLod0, standard.maxVerticesLod0);
function vessel(entry, handle) {
  // Buffers on a parent can back the mesh children. Count the visible renderables only once.
  let vertices = 0, drawCalls = 0;
  function visit(node) {
    if (node.visible === false) return;
    const position = node.geometry?.attributes?.position;
    if (position?.count && node.material?.visible !== false) {
      vertices += position.count;
      drawCalls += Array.isArray(node.material) ? node.geometry.groups.length : 1;
    } else if (node.children?.length) node.children.forEach(visit);
    else for (const buffer of node.buffers ?? []) {
      if (!buffer.positions?.length) continue;
      vertices += buffer.positions.length / 3;
      drawCalls++;
    }
  }
  visit(handle.object3D ?? handle.root ?? handle);
  const { voxelSizeMeters, vertexCount: reportedVertices } = handle.stats;
  const errors = [];
  if (entry.category !== 'vessel' || !vertices || vertices !== reportedVertices) throw Error('LOD0 geometry mismatch');
  if (vertices > passBudget) errors.push({ ruleId: 'pass_and_dropin.categories.vessel.maxVerticesLod0',
    message: `Measured ${vertices} LOD0 vertices, category pass limit ${passBudget}.` });
  if (!(voxelSizeMeters >= standard.minVoxelSizeMeters && voxelSizeMeters <= standard.maxVoxelSizeMeters)) {
    errors.push({ ruleId: 'vehicle.vessel.maxVoxelSizeMeters',
      message: `LOD0 voxel size ${voxelSizeMeters} m, required ${standard.minVoxelSizeMeters} to ${standard.maxVoxelSizeMeters} m.` });
  }
  if (drawCalls > standard.maxDrawCalls) errors.push({ ruleId: 'vehicle.vessel.maxDrawCalls',
    message: `Measured ${drawCalls} LOD0 draw calls, limit ${standard.maxDrawCalls}.` });
  return { vertices, reportedVertices, drawCalls, voxelSizeMeters, errors,
    withinVehicleBudget: vertices > 0 && vertices <= standard.maxVerticesLod0 };
}

function garment(entry, handle) {
  const { id, hostSlot, mountSlot, layer, wearableParts, voxelSizeMeters } = handle;
  const slot = validateHostSlotContract({ hostSlot, mountSlots: [mountSlot], layer, garmentMeta: entry.garmentMeta });
  const errors = slot.errors.map(e => ({ ruleId: e.rule, message: e.message }));
  if (entry.category !== 'garment' || id !== entry.id || entry.slot !== hostSlot) {
    errors.push({ ruleId: 'FEATURE.WEARABLE.HOST_SLOT_MATCH', message: 'Catalog identity or slot mismatch.' });
  }
  // Translate the entire authored bind grid together, keeping the relative positions of all bones.
  const cells = wearableParts.flatMap(p => p.voxels);
  const axes = ['x', 'y', 'z'];
  const min = axes.map(axis => Math.min(...cells.map(cell => cell[axis])));
  const [dimX, dimY, dimZ] = axes.map((axis, i) => Math.max(...cells.map(cell => cell[axis])) - min[i] + 1);
  const occ = extractOccupancy({ dimX, dimY, dimZ, voxelSizeMeters,
    voxels: cells.map(cell => axes.map((axis, i) => cell[axis] - min[i])) });
  if (!occ?.count) throw Error('no bind occupancy');
  const torso = detectWrongSlotJacket(occ, handle);
  if (torso.isWrongSlotJacket) errors.push({ ruleId: 'GARMENT.SILHOUETTE.NO_WRONG_SLOT_JACKET', message: 'Wrong-slot torso jacket.' });
  const fit = checkHeroWearable(handle);
  if (!fit.ok) errors.push({ ruleId: 'checkHeroWearable',
    message: `${mountSlot} failed hero fit. ${fit.errors.map(e => e.replace(id + ': ', '')).join(', ')}.` });
  return { registeredSlot: entry.slot, hostSlot, mountSlot, layer, bones: wearableParts.map(p => p.bone),
    slotContract: slot.ok, torso, heroFit: fit.ok, errors };
}

async function audit(id, inspect, context = { lodLevel: 0 }) {
  const { entry, packId } = catalog.get(id) ?? {};
  let handle;
  try {
    if (!entry) throw Error('missing registered entry');
    handle = await entry.buildVisual(context);
    return { id, packId, ...inspect(entry, handle) };
  } catch (error) {
    return { id, packId, errors: [{ ruleId: 'buildVisual', message: error.message }] };
  } finally {
    handle?.dispose?.();
  }
}

const vessels = [], garments = [], calibrators = [];
for (const id of ['c2_sea_vessel_copperanvil_paddlewheel_ironclad', 'c2_sea_vessel_morningstar_royal_square_brig']) {
  vessels.push(await audit(id, vessel));
}
for (const id of ['c11_wda_hum_winter_thick_scarf', 'c6_rc_scarf_chunky_wool', 'c7_cloth_sash_knight_shoulder_baldric',
  'c9_sig_shawl_moondew_velvet', 'c4_cw_garment_oilcloth_gear_pocket_coat', 'c7_wzone_fish_tungoil_slicker']) {
  garments.push(await audit(id, garment, { mode: 'wearable' }));
}
for (const id of ['hero_head_standard', 'hero_body_petite_088', 'hero_body_standard_100', 'hero_body_stout_114']) {
  calibrators.push(await audit(id, (entry, handle) => {
    const target = humanoids.standards[id === 'hero_head_standard' ? 'humanoid.head' : 'humanoid.body'];
    const { voxelSizeMeters } = handle.stats;
    return { category: entry.category, voxelSizeMeters, maxVoxelSizeMeters: target.maxVoxelSizeMeters,
      errors: voxelSizeMeters > 0 && voxelSizeMeters <= target.maxVoxelSizeMeters ? [] : [{
        ruleId: 'HUMANOID.VOXEL_SIZE_MAX', message: `Calibration reference measures ${voxelSizeMeters} m, hero limit ${target.maxVoxelSizeMeters} m.`,
      }] };
  }));
}

// Inspect the active LA routes as well as the two legacy router files.
const source = file => readFileSync(join(root, 'src/content/packs', file), 'utf8');
function surface(file) {
  const code = source(file);
  const { hasSurfaceCraftPaint, hasArchitecturalRelief } = checkSourceStaticRules(code).signals;
  const bindings = code.match(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*VoxelV3SurfaceCraft\.js['"]/s)?.[1];
  const paint = bindings?.match(/\bpaint\b(?:\s+as\s+(\w+))?/);
  const namespace = code.match(/import\s+\*\s+as\s+(\w+)\s+from\s*['"][^'"]*VoxelV3SurfaceCraft\.js['"]/);
  const alias = paint?.[1] ?? (namespace ? namespace[1] + '\\.paint' : null);
  const aliasCalled = alias != null && new RegExp('\\b' + alias + '\\s*\\(').test(code);
  return { file, importsPaint: Boolean(paint || namespace), hasSurfaceCraftPaint: hasSurfaceCraftPaint || aliasCalled, hasArchitecturalRelief };
}
function architecture(dir, table) {
  const router = dir + '/mastercraftPart1.js';
  const code = source(router);
  const modules = new Map([...code.matchAll(/import \* as (\w+) from ['"]\.\/(.+?\.js)['"]/g)].map(([, k, v]) => [k, v]));
  const routing = code.split('const ' + table + ' = Object.freeze({')[1].split('\n});')[0];
  const targets = [...routing.matchAll(/^\s*(\w+):\s*(?:laRuralSpec\()?(\w+)/gm)].map(([, id, key]) =>
    ({ id, registered: catalog.has(id), ...surface(dir + '/' + modules.get(key)) }));
  if (!targets.length) throw Error('no active routes in ' + router);
  return { router: surface(router), targets };
}
const buildings = [architecture('buildings_rural', 'LA_RURAL_SPECS'), architecture('buildings_civic', 'LA02_MODULES')];
const threeImports = ['buildings_civic/grand_freeport_landmarks', 'buildings_civic', 'settlement_layouts'].map(dir => {
  const file = dir + '/mastercraftPart1.js';
  const { violations } = checkSourceStaticRules(source(file));
  return { file, importsThree: violations.some(v => v.code === 'PACK_THREE_IMPORT') };
});
const findings = [...vessels, ...garments, ...calibrators].flatMap(({ id, errors }) =>
  errors.map(error => ({ assetId: id, ...error })));
for (const { targets } of buildings) {
  for (const t of targets) {
    if (t.registered && (!t.importsPaint || !t.hasSurfaceCraftPaint)) {
      findings.push({ assetId: t.id, ruleId: 'BUILDING.EXPLICIT_SURFACE_CRAFT_PAINT_IMPORT',
        message: `${t.file} ${t.importsPaint ? 'imports paint but does not call it' : 'does not import SurfaceCraft paint'}.` });
    }
  }
}
findings.sort((a, b) => a.assetId.localeCompare(b.assetId, 'en') || a.ruleId.localeCompare(b.ruleId, 'en'));
const report = {
  targetBaseline: 'a6943633a1c51ab132eb606d28b7d0aa01be9f3f',
  limits: { vehicleBudget: standard.maxVerticesLod0, passBudget, maxDrawCalls: standard.maxDrawCalls,
    maxVoxelSizeMeters: standard.maxVoxelSizeMeters },
  vessels, garments, calibrators, buildings, threeImports, findings,
  stubRegistered: catalog.has('exemplar_wearable_avatar'),
};
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
if (values['write-findings']) {
  writeFileSync(join(root, 'data/asset_standards/quality_findings.v1.json'), JSON.stringify({ schemaVersion: 1, findings }, null, 2) + '\n');
}
console.log(JSON.stringify({ findings: findings.length, assets: new Set(findings.map(f => f.assetId)).size, output }));
if (findings.length || report.stubRegistered || threeImports.some(t => t.importsThree)) process.exitCode = 1;
