import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { encodePngRgba } from '../lib/png-encoder.mjs';
import { computeSha256Hex, decodeCvox } from '../lib/voxel-pack-format.mjs';
import { terrainStampIds } from './capture.mjs';

const stampRoot = new URL('../../../data/worldgen/stamps/', import.meta.url);
const artifactRoot = new URL('../../../artifacts/round6/stamps/', import.meta.url);

function renderProjections(bed, subject) {
  const dims = [bed.dimX, bed.dimY, bed.dimZ];
  const scale = 3;
  const gap = 12;
  const views = [
    { horizontal: 0, vertical: 2, ray: 1, above: true, top: true },
    { horizontal: 0, vertical: 1, ray: 2, above: true, top: false },
    { horizontal: 2, vertical: 1, ray: 0, above: false, top: false },
  ];
  const layers = [
    (i) => bed.palette[bed.cells[i] - 1],
    (i) => subject.palette[subject.cells[i] - 1],
    (i) => subject.palette[subject.cells[i] - 1] ?? bed.palette[bed.cells[i] - 1],
  ];
  const tileWidth = Math.max(dims[0], dims[2]) * scale;
  const width = tileWidth * layers.length + gap * (layers.length + 1);
  const height = views.reduce((sum, view) => sum + dims[view.vertical] * scale + gap, gap);
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < rgba.length; i += 4) rgba.set([27, 31, 36, 255], i);

  let yOffset = gap;
  for (const { horizontal, vertical, ray, above, top } of views) {
    const point = [0, 0, 0];
    const columns = dims[horizontal];
    const rows = dims[vertical];
    for (const [layerIndex, readVoxel] of layers.entries()) {
      const xOffset = gap + layerIndex * (tileWidth + gap) + Math.floor((tileWidth - columns * scale) / 2);
      for (let v = 0; v < rows; v += 1) {
        point[vertical] = top ? v : rows - 1 - v;
        for (let u = 0; u < columns; u += 1) {
          point[horizontal] = u;
          let voxel;
          for (let d = 0; d < dims[ray] && !voxel; d += 1) {
            point[ray] = above ? dims[ray] - 1 - d : d;
            const [x, y, z] = point;
            voxel = readVoxel((y * dims[2] + z) * dims[0] + x);
          }
          const color = voxel ? [voxel.r, voxel.g, voxel.b, 255] : [44, 49, 55, 255];
          for (let py = 0; py < scale; py += 1) {
            for (let px = 0; px < scale; px += 1) {
              const offset = ((yOffset + v * scale + py) * width + xOffset + u * scale + px) * 4;
              rgba.set(color, offset);
            }
          }
        }
      }
    }
    yOffset += rows * scale + gap;
  }
  return encodePngRgba(width, height, rgba);
}

async function readLayer({ file, sha256 }) {
  const bytes = await readFile(new URL(file, stampRoot));
  if (computeSha256Hex(bytes) !== sha256) throw new Error(`Terrain stamp checksum mismatch: ${file}`);
  return decodeCvox(bytes);
}

async function main() {
  const { values } = parseArgs({ options: { id: { type: 'string', multiple: true } } });
  const ids = [...new Set(values.id ?? terrainStampIds)];
  if (ids.some((id) => !terrainStampIds.includes(id))) throw new Error('Unknown surveyed terrain stamp asset');
  await mkdir(artifactRoot, { recursive: true });
  for (const id of ids) {
    const { geometry } = JSON.parse(await readFile(new URL(`${id}.json`, stampRoot), 'utf8'));
    const [bed, subject] = await Promise.all([readLayer(geometry.bed), readLayer(geometry.subject)]);
    const output = new URL(`${id}.png`, artifactRoot);
    await writeFile(output, renderProjections(bed, subject));
    console.log(path.relative(process.cwd(), fileURLToPath(output)));
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
