// Godot's PCK cannot see ../data. Mirror just the catalogs read by the live studio.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { check: { type: 'boolean' } } });
const source = new URL('../../../data/characters/', import.meta.url);
const target = new URL('../../../godot/data/characters/', import.meta.url);
if (!values.check) mkdirSync(target, { recursive: true });
for (const name of ['body_profiles', 'face_profiles', 'palette_sets', 'steppe_outfits', 'cultural_wardrobes', 'rig_profiles']) {
  const path = new URL(name + '.json', target);
  const bytes = readFileSync(new URL(name + '.json', source));
  if (!values.check) writeFileSync(path, bytes);
  if (!readFileSync(path).equals(bytes)) throw Error('Stale packaged character data: ' + name);
}
