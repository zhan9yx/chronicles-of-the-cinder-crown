// Preserve the authored bearing above the patch's cosmetic displacement limit.
// The terrain owns the feathered perimeter. The subject owns every overlap.
import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { terrainStampIds } from './terrain-stamps/capture.mjs';
import { requireTerrainStampSource } from './terrain-stamps/stamp.mjs';
import { computeSha256Hex, decodeCvox, encodeCvox } from './lib/voxel-pack-format.mjs';

const root = new URL('../../', import.meta.url);
const source = new URL('data/worldgen/stamps/', root);
const output = new URL('godot/data/local_stamps_v1.json', root);
const catalog = JSON.parse(await readFile(new URL('data/worldgen/landforms/catalog.v1.json', root)));
const { values } = parseArgs({ options: { check: { type: 'boolean' } } });
const entries = {};
for (const id of terrainStampIds) {
  requireTerrainStampSource(catalog, id);
  const raw = await readFile(new URL(id + '.json', source));
  const { geometry, sockets, atomicSpec, provenance, ...surface } = JSON.parse(raw);
  const { grid, heightDeltaMm, coverage, semanticMaterialIds } = surface;
  const size = grid.width * grid.depth;
  if (surface.schemaVersion !== 1 || surface.sourceAssetId !== id || surface.previewOnlyMesh !== false ||
      surface.scaleSemantic !== 'world_scale' || grid.cellSizeM !== 0.05 ||
      ![heightDeltaMm, coverage, semanticMaterialIds].every(a => a.length === size) ||
      !coverage.includes(1) || coverage.some((c, i) => c === 0
        ? heightDeltaMm[i] !== 0 || semanticMaterialIds[i] !== 0
        : c !== 1 || !(semanticMaterialIds[i] > 0 && semanticMaterialIds[i] <= 32))) {
    throw new Error('Invalid surveyed surface for ' + id);
  }
  const subject = geometry.subject;
  if (subject.file !== id + '.subject.' + subject.sha256.slice(0, 16) + '.cvox') {
    throw new Error('Invalid subject path for ' + id);
  }
  const bytes = await readFile(new URL(subject.file, source));
  const decoded = decodeCvox(bytes);
  if (computeSha256Hex(bytes) !== subject.sha256 ||
      decoded.cells.reduce((n, cell) => n + (cell !== 0), 0) !== subject.voxelCount ||
      [decoded.dimX, decoded.dimY, decoded.dimZ].some((v, i) => v !== geometry.dimensionsVoxels[i])) {
    throw new Error('Surveyed subject mismatch for ' + id);
  }
  const bed = geometry.bed;
  if (bed.file !== id + '.bed.' + bed.sha256.slice(0, 16) + '.cvox') throw new Error('Invalid bed path');
  const bedBytes = await readFile(new URL(bed.file, source));
  const support = decodeCvox(bedBytes);
  if (computeSha256Hex(bedBytes) !== bed.sha256 ||
      ['dimX', 'dimY', 'dimZ', 'voxelSizeMeters'].some(k => decoded[k] !== support[k])) {
    throw new Error('Surveyed bed mismatch for ' + id);
  }
  let replaced = 0;
  for (let i = 0; i < support.cells.length; i++) {
    if (support.cells[i] && decoded.cells[i]) {
      replaced++;
      support.cells[i] = 0;
    }
  }
  if (replaced !== geometry.replacedBedVoxels) throw new Error('Bed overlap mismatch for ' + id);
  const bearing = Buffer.from(encodeCvox(support));
  // Keep integral JSON tokens intact through Godot's double-based JSON parser.
  entries[id] = {
    sourceSha256: computeSha256Hex(raw), stampJson: JSON.stringify(surface),
    originM: geometry.originM, axisXZ: surface.axisXZ, referenceYM: surface.referenceYM,
    subjectSha256: subject.sha256, subjectCvox: bytes.toString('base64'), sockets, atomicSpec,
    bearingSha256: computeSha256Hex(bearing), bearingCvox: bearing.toString('base64'),
  };
}
const body = JSON.stringify({ schemaVersion: 1, entries }, null, 2) + '\n';
if (values.check) {
  if (await readFile(output, 'utf8') !== body) throw new Error('Stale local_stamps_v1.json');
} else {
  await writeFile(output, body);
}
console.log('Local terrain stamps:', Object.keys(entries).length, 'bytes:', Buffer.byteLength(body));
