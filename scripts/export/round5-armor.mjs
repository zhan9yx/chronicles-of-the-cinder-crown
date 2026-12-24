// Build only the authored bind-grid segments. The display GLB is a different
// coordinate space and has no reliable limb assignments.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { assertHeroDescriptor } from '../../src/avatar/hero/HeroDescriptor.js';
import { VoxelCraftGrid } from '../../src/core/VoxelCraftKernel.js';
import { inspectGlb, writeGlb } from './lib/glb-writer.mjs';

const wardrobe = new URL('../../src/content/packs/wardrobe/', import.meta.url);
const godot = new URL('../../godot/', import.meta.url);
const registry = JSON.parse(readFileSync(new URL('data/full_catalog_registry.json', godot)));
const files = readdirSync(wardrobe, { recursive: true }).map(file => file.replaceAll('\\', '/'));
const selected = registry.entries.filter(e => /(?:_mh_|c9_deepwell)/.test(e.packId) && e.category === 'garment');
if (selected.length !== 32 || new Set(selected.map(e => e.id)).size !== 32) throw Error('Forged garment roster changed');
mkdirSync(new URL('assets/catalog/', godot), { recursive: true });

// Older legwear uses plate names, lowercase labels or CALF for the region.
// Each of these bones owns exactly one region. Never reassign the bone.
function normalizeRegions(wearable) {
  const changed = new Set();
  for (const { bone, voxels } of wearable.wearableParts) {
    if (!/^(pelvis|(thigh|shin|foot)\.[LR])$/.test(bone)) continue;
    const region = bone.replace('.', '_').toUpperCase();
    for (const cell of voxels) {
      if (cell.region === region) continue;
      changed.add(cell.region);
      cell.region = region;
    }
  }
  return [...changed].sort();
}

function buildSegment({ bone, voxels }, index, voxelSizeMeters) {
  const axes = ['x', 'y', 'z'];
  const lo = axes.map(axis => Math.min(...voxels.map(cell => cell[axis])));
  const dims = axes.map((axis, i) => Math.max(...voxels.map(cell => cell[axis])) - lo[i] + 1);
  const grid = new VoxelCraftGrid(...dims.map(n => Math.max(2, n)), {
    voxelSizeMeters, materialKeys: [...new Set(voxels.map(cell => cell.material))],
  });
  for (const cell of voxels) {
    if (cell.dy) throw Error('Fractional bind phase requires the hero surface extractor');
    grid.set(cell.x - lo[0], cell.y - lo[1], cell.z - lo[2], cell.color, cell.material);
  }
  const mesh = grid.meshWithBakedAO({ heightGroundShade: 0 });
  if (!mesh.buffers.length) throw Error('Empty segment ' + bone);
  // Undo the grid mesher's feet-bottom-centre pivot to recover absolute bind metres.
  const translation = lo.map((v, i) => v * voxelSizeMeters - mesh.bounds.min[axes[i]]);
  const bindY = [lo[1] * voxelSizeMeters, (lo[1] + dims[1]) * voxelSizeMeters];
  return { name: 'Segment' + index, attachedBone: bone, translation, buffers: mesh.buffers, bindY };
}

const report = { mountedCandidates: 0, parts: 0, partsById: {}, normalized: [], noWearableParts: [] };
const bakes = [];
for (const { id, slot } of selected) {
  const matches = files.filter(file => file.endsWith('/' + id + '.js'));
  if (matches.length !== 1) throw Error('Expected one authored wardrobe module for ' + id);
  const source = matches[0];
  const mod = await import(new URL(source, wardrobe));
  if (mod.ASSET_ENTRY.id !== id) throw Error('Descriptor id mismatch ' + id);
  const handle = mod.buildVisual({ mode: 'wearable' });
  const output = { version: 1, id, slot, source, parts: [] };
  if (!handle.wearableParts?.length) {
    handle.dispose?.();
    report.noWearableParts.push(id);
  } else {
    const wearable = structuredClone(handle);
    output.normalizedRegions = normalizeRegions(wearable);
    if (output.normalizedRegions.length) report.normalized.push(id);
    assertHeroDescriptor(wearable);
    if (wearable.id !== id || wearable.hostSlot !== slot) throw Error('Registry slot mismatch ' + id);
    const nodes = wearable.wearableParts.map((part, i) => buildSegment(part, i, wearable.voxelSizeMeters));
    const glb = writeGlb({ name: id, nodes });
    const audit = inspectGlb(glb);
    if (!audit.valid) throw Error(audit.errors.join(', '));
    output.parts = nodes.map(n => ({ node: n.name, bone: n.attachedBone, bindY: n.bindY }));
    output.mountSlot = wearable.mountSlot;
    output.cage = wearable.cageId;
    output.bytes = glb.byteLength;
    output.glbGzip = gzipSync(glb, { level: 3 }).toString('base64');
    report.partsById[id] = wearable.wearableParts.length;
    report.mountedCandidates++;
    report.parts += nodes.length;
    bakes.push(output);
  }
}
// A partial roster must not replace working bakes with empty sidecars.
if (report.noWearableParts.length) {
  throw Error('Missing wearable parts: ' + report.noWearableParts.join(', '));
}
for (const output of bakes) {
  writeFileSync(new URL('assets/catalog/' + output.id + '.armor.json', godot), JSON.stringify(output) + '\n');
}
console.log(JSON.stringify(report));
