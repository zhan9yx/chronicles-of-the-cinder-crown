import { PackRegistry } from '../../content/packs/PackRegistry.js';

// Vite must see literal chunk edges. Only manifest entries can be requested,
// never arbitrary files matched by the glob. Node follows the registry's URL.
const modules = import.meta.env ? import.meta.glob([
  '../../content/packs/**/index.js', '!../../content/packs/index.js',
]) : null;

export function packSource(modulePath, entry, sources = modules) {
  if (!entry || entry.enabled === false || modulePath !== entry.modulePath ||
      typeof modulePath!=='string' || !modulePath.startsWith('./') || modulePath.includes('..'))
    throw Error('Invalid pack source '+entry?.packId);
  if (!sources) return import(/* @vite-ignore */ entry.resolvedUrl);
  const key = '../../content/packs/'+modulePath.slice(2);
  if (!Object.hasOwn(sources,key)) throw Error('Pack not bundled '+entry.packId+' '+modulePath);
  return sources[key]();
}

// A descriptor read must not call pack.load or allocate an instance per entry.
// The viewer and metadata gates share this path. Sessions still use PackLoader.
export async function readDescriptor(record, load = packSource) {
  const mod = await load(record.modulePath,record);
  const pack = mod?.pack ?? mod?.default ?? mod;
  if (pack?.packId !== record.packId || pack.domain !== record.domain || !Array.isArray(pack.entries))
    throw Error('Descriptor mismatch '+record.packId);
  return pack;
}

export function packSources(registry = new PackRegistry()) {
  return registry.listAll().filter(r=>r.enabled);
}

export function selectSources(records, onlyPack) {
  if (!onlyPack) return records;
  const record = records.find(r=>r.packId===onlyPack && r.enabled!==false);
  if (!record) throw Error('Unknown or disabled pack '+onlyPack);
  return [record];
}
