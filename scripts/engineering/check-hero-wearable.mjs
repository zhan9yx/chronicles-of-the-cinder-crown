#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import slots from '../../data/characters/slot_mapping.json' with { type: 'json' };
import garmentRules from '../../data/asset_standards/garments.v1.json' with { type: 'json' };
import { buildHeroBody } from '../../src/avatar/hero/HeroBody.js';
import { buildHeroModel } from '../../src/avatar/hero/HeroModel.js';
import { buildHeroOutfit } from '../../src/avatar/hero/HeroOutfits.js';
import { HERO_POSES } from '../../src/avatar/hero/HeroPose.js';
import { auditHeroPose } from '../../src/avatar/hero/HeroFit.js';

const requiredSegments = {
  outer_top: ['chest', 'spine', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
  outer_bottom: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
  footwear: ['shin.L', 'shin.R', 'foot.L', 'foot.R'],
  cape: ['chest'],
};

export function allowedBones(slot) {
  if (slot === 'footwear') return slots.hostSlotMappings.footwear_shoes.defaultBones;
  if (slot.startsWith('bracer.')) return ['forearm.' + slot.at(-1)];
  if (slot.startsWith('glove.')) return ['forearm.' + slot.at(-1), 'hand.' + slot.at(-1)];
  if (slot.startsWith('foot.')) return ['shin.' + slot.at(-1), slot];
  if (slot.startsWith('belt') || slot === 'apron') return ['pelvis', 'spine'];
  return Object.values(slots.hostSlotMappings)
    .filter(host => host.allowedMountSlots.includes(slot))
    .flatMap(host => host.defaultBones);
}

function envelope(points) {
  const bounds = { minX: Infinity, minY: Infinity, minZ: Infinity, maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity };
  for (const { x, y, z } of points) {
    bounds.minX = Math.min(bounds.minX, x);
    bounds.minY = Math.min(bounds.minY, y);
    bounds.minZ = Math.min(bounds.minZ, z);
    bounds.maxX = Math.max(bounds.maxX, x);
    bounds.maxY = Math.max(bounds.maxY, y);
    bounds.maxZ = Math.max(bounds.maxZ, z);
  }
  return bounds;
}

// A single hanging panel may have folds and raised embroidery. Two disjoint
// depth intervals on the same viewing ray form a second wall or a tube.
function isOpenSheet(panel) {
  const columns = new Map();
  for (const { x, y, z } of panel) {
    const key = x + ',' + y;
    const c = columns.get(key) ?? { min: z, max: z, count: 0 };
    c.min = Math.min(c.min, z);
    c.max = Math.max(c.max, z);
    c.count++;
    columns.set(key, c);
  }
  for (const c of columns.values()) if (c.max - c.min + 1 !== c.count) return false;
  if (!panel.length) return false;
  const stack = [[panel[0].x, panel[0].y]];
  while (stack.length) {
    const [x, y] = stack.pop();
    if (!columns.delete(x + ',' + y)) continue;
    stack.push([x + 1, y], [x - 1, y], [x, y - 1], [x, y + 1]);
  }
  return columns.size === 0;
}

// Check the actual resampled shell. Changing a display stand's label to a
// valid bone must not make a floor-to-helmet support into a wearable part.
function checkShape(item, cells, body, errors) {
  const { id, mountSlot } = item;
  const bones = new Set(cells.map(v => v.bone));
  const allowed = allowedBones(mountSlot);
  for (const bone of requiredSegments[mountSlot] ?? []) {
    if (!bones.has(bone)) errors.push(id + ': missing segment ' + bone);
  }
  const span = envelope(cells);
  if (span.minX >= span.maxX || span.minY >= span.maxY) errors.push(id + ': degenerate wearable');
  const { cage } = body;
  const cm = cage.voxelSizeMeters;
  const reach = Math.ceil(cage.headHeightM / cm);
  const anchorMargin = Math.ceil(slots.shellLayers[4].maxClearanceM / cm) + 1;
  for (const bone of bones) {
    if (!allowed.includes(bone)) errors.push(id + ': invalid ' + mountSlot + ' binding ' + bone);
    const segment = cells.filter(v => v.bone === bone);
    const bounds = envelope(body.voxels.filter(v => v.bone === bone));
    const distance = v => Math.max(bounds.minX - v.x, v.x - bounds.maxX,
      bounds.minY - v.y, v.y - bounds.maxY, bounds.minZ - v.z, v.z - bounds.maxZ);
    if (!segment.some(v => distance(v) <= anchorMargin)) errors.push(id + ': no anchor near ' + bone);
    if (segment.some(v => v.y < 0 || (v.y === 0 && !bone.startsWith('foot.')) ||
        (!v.cloth && (v.y < bounds.minY - reach || v.y > bounds.maxY + reach)))) {
      errors.push(id + ': pedestal or geometry outside ' + bone);
    }
  }
  if (mountSlot !== 'cape') return;
  const panel = cells.filter(v => v.cloth);
  const sheet = envelope(panel);
  // Closures and collar trim may cross the front near the shoulders. Below
  // the chest the cape must remain an open rear sheet, even for untagged cells.
  const chest = cage.landmarks.sternumY / cm;
  if (sheet.maxY < chest || sheet.minY >= chest || sheet.maxZ >= 0 || !isOpenSheet(panel) ||
      cells.some(v => v.y < chest && (v.z >= 0 || !v.cloth))) {
    errors.push(id + ': cape must hang from the back with an open front');
  }
}

function measure(model, garments, errors) {
  const cells = model.fitted.voxels.filter(v => v.garmentId);
  const vertices = new Map();
  const batches = new Map();
  const surfaceColors = new Set();
  let drawCalls = 0;
  model.group.traverseVisible(mesh => {
    if (!mesh.isMesh) return;
    const id = mesh.userData.garmentId;
    if (id) {
      const count = Array.isArray(mesh.material) ? mesh.geometry.groups.length : 1;
      drawCalls += count;
      batches.set(id, (batches.get(id) ?? 0) + count);
      const colors = mesh.geometry.getAttribute('color');
      if (!colors) errors.push(id + ': garment has no vertex colors');
      for (let i = 0; i < (colors?.count ?? 0); i++) {
        surfaceColors.add(colors.getX(i) + ',' + colors.getY(i) + ',' + colors.getZ(i));
      }
    }
    const n = mesh.geometry.getAttribute('position')?.count ?? 0;
    vertices.set(id, (vertices.get(id) ?? 0) + n);
  });
  if (!vertices.get('')) errors.push('missing visible body mesh');
  let vertexCount = 0;
  for (const item of garments) {
    if (!vertices.get(item.id)) errors.push(item.id + ': missing visible garment mesh');
    const rule = Object.values(garmentRules.standards).find(r => r.hostSlot === item.hostSlot);
    if (vertices.get(item.id) > (rule?.maxVerticesLod0 ?? 90000) || batches.get(item.id) > 4) {
      errors.push(item.id + ': fitted mesh exceeds the single-piece LOD0 budget');
    }
    vertexCount += vertices.get(item.id) ?? 0;
    checkShape(item, cells.filter(v => v.garmentId === item.id), model.body, errors);
  }
  const counts = new Map();
  for (const v of cells) counts.set(v.material, (counts.get(v.material) ?? 0) + 1);
  return {
    vertexCount, voxelCount: cells.length, materialCount: counts.size,
    materials: Array.from(counts, ([material, voxelCount]) => ({ material, voxelCount })),
    drawCalls, visibleBaseColors: surfaceColors.size, boneCount: new Set(cells.map(v => v.bone)).size,
  };
}

/** Machine fit evidence. Category pass separately verifies the reviewed PNGs. */
export function checkHeroOutfit(garments, { body } = {}) {
  const errors = [];
  const poses = {};
  let model, fit, measurements;
  try {
    if (!Array.isArray(garments) || !garments.length) throw new Error('expected one or more wearables');
    model = buildHeroModel('base', { garments, body: body ?? buildHeroBody() });
    fit = model.fitted.report;
    if (!fit.passed || !fit.protectedRegionsIntact || fit.failedOcclusions.length) {
      errors.push('failed bind fit, mask coverage or protected regions');
    }
    measurements = measure(model, garments, errors);
    for (const name of HERO_POSES) {
      const report = auditHeroPose(model.fitted, model.pose(name));
      poses[name] = report;
      if (!report.passed || report.maxPenetrationM > 1e-9) errors.push(name + ': failed pose fit');
      for (const garment of garments) {
        if (!garment.clothPanel) continue;
        const panel = report.drape[garment.id];
        if (!panel?.guardedCells || !Number.isFinite(panel.measuredMinClearanceM) || !panel.clearancePassed) {
          errors.push(name + ': missing or insufficient rear clearance for ' + garment.id);
        }
      }
    }
  } catch (error) {
    errors.push(error.message);
  } finally {
    model?.dispose();
  }
  return { ok: errors.length === 0, errors, measurements, fit, poses };
}

export function checkHeroWearable(garment, options) {
  return checkHeroOutfit([garment], options);
}

async function run() {
  const { values } = parseArgs({ options: {
    file: { type: 'string' }, body: { type: 'string' }, outfit: { type: 'string' }, proof: { type: 'string' },
  } });
  const results = [];
  function check(id, garments, body) {
    const result = checkHeroOutfit(garments, { body });
    results.push({ id, ...result });
    if (!result.ok) process.exitCode = 1;
  }
  if (values.file) {
    if (values.outfit) throw new Error('--outfit and --file are mutually exclusive');
    const garment = JSON.parse(readFileSync(values.file, 'utf8'));
    const body = buildHeroBody({ ears: values.body ?? 'human' });
    check(garment?.id, [garment], body);
    if (values.proof && results[0].ok) {
      if (!values.proof.endsWith('.png')) throw new Error('--proof requires a .png output path');
      const { renderHeroSheet } = await import('./render-hero-wardrobe.mjs');
      const model = buildHeroModel('base', { body, garments: [garment] });
      try {
        results[0].proof = await renderHeroSheet(model, { id: 'wearable', title: garment.id, out: values.proof });
      } finally {
        model.dispose();
      }
    }
  } else {
    if (values.body || values.proof) throw new Error('--body and --proof require --file');
    for (const id of values.outfit ? [values.outfit] : ['lion', 'ranger']) {
      const body = buildHeroBody({ ears: id === 'ranger' ? 'feline' : 'human' });
      const garments = buildHeroOutfit(id, body);
      check(id, garments, body);
      for (const garment of garments) check(garment.id, [garment], body);
    }
  }
  console.log(JSON.stringify({ ok: !process.exitCode, results }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
