const fields = new Set(['key', 'version', 'aliases', 'read', 'prepare']);
const reserved = new Set(['schemaVersion', 'version', 'contractVersion', 'checksum', 'crc32Signature']);

function claim(paths, name) {
  if (typeof name !== 'string') throw TypeError('Invalid slice name');
  const parts = name.split('.');
  if (reserved.has(parts[0]) || parts.some(part =>
    !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(part) || Object.hasOwn(Object.prototype, part))) {
    throw TypeError('Invalid slice name ' + name);
  }
  // A writer for a whole record would also overwrite any nested writer.
  for (const other of paths) {
    if (name === other || name.startsWith(other + '.') || other.startsWith(name + '.')) {
      throw Error('Slice collision ' + name + ' / ' + other);
    }
  }
  paths.add(name);
}

/**
 * Names are field paths in the existing save. The first alias is the legacy
 * output path, further aliases are read-only. Declaration order is apply order.
 */
export function compileSlicePlan(defs) {
  if (!Array.isArray(defs)) throw TypeError('Expected slice definitions');
  const paths = new Set();
  const plan = [];
  for (const def of defs) {
    if (!def || Object.getPrototypeOf(def) !== Object.prototype ||
        Reflect.ownKeys(def).some(field => !fields.has(field))) {
      throw TypeError('Invalid slice definition');
    }
    const { key, version, aliases = [], read, prepare } = def;
    if (!Number.isSafeInteger(version) || version < 1 || !Array.isArray(aliases) ||
        [read, prepare].some(fn => typeof fn !== 'function' || fn.constructor !== Function)) {
      throw TypeError('Invalid slice definition ' + key);
    }
    claim(paths, key);
    const names = [...aliases];
    for (const name of names) claim(paths, name);
    plan.push(Object.freeze({ key, version, aliases: Object.freeze(names), read, prepare }));
  }
  return Object.freeze(plan);
}
