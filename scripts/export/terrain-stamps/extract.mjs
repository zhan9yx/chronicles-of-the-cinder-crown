import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { terrainStampIds } from './capture.mjs';
import { extractTerrainStamp, serializeTerrainStamp } from './stamp.mjs';

async function main() {
  const { values } = parseArgs({
    options: {
      id: { type: 'string', multiple: true },
      out: { type: 'string' },
      check: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) {
    console.log('node scripts/export/terrain-stamps/extract.mjs [--id <assetId> ...] [--out <dir>] [--check]');
    return;
  }

  const ids = [...new Set(values.id ?? terrainStampIds)];
  const out = path.resolve(values.out ?? fileURLToPath(new URL('../../../data/worldgen/stamps/', import.meta.url)));
  const packages = [];
  for (const id of ids) {
    const { stamp, files } = await extractTerrainStamp(id);
    packages.push({ id, stamp, files, json: Buffer.from(serializeTerrainStamp(stamp)) });
  }

  if (values.check) {
    for (const { id, files, json } of packages) {
      for (const [name, bytes] of [...files, [`${id}.json`, json]]) {
        if (!(await readFile(path.join(out, name))).equals(bytes)) {
          throw new Error(`Stale terrain stamp artifact: ${name}`);
        }
      }
    }
  } else {
    await mkdir(out, { recursive: true });
    const staging = await mkdtemp(path.join(out, '.stamp-'));
    try {
      for (const { id, files, json } of packages) {
        const name = `${id}.json`;
        for (const [filename, bytes] of [...files, [name, json]]) {
          const staged = path.join(staging, filename);
          await writeFile(staged, bytes);
          // Publish the hash-named layer files before the JSON which references them.
          await rename(staged, path.join(out, filename));
        }
      }
    } finally {
      await rm(staging, { recursive: true, force: true });
    }
  }

  for (const { id, stamp } of packages) {
    const { grid, coverage, geometry } = stamp;
    const covered = coverage.reduce((sum, covered) => sum + covered, 0);
    console.log(`${values.check ? 'Verified' : 'Exported'} ${id}: ${grid.width} x ${grid.depth} at ${grid.cellSizeM} m, ${covered} covered columns, ${geometry.subject.voxelCount} subject voxels`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
