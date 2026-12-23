// Fixture coordinates belong to the unscaled GLB root in metres, Y up. Do not
// translate them using the authoring grid, or apply the placement scale twice.
function copyData(value, label, depth = 0) {
  if (depth > 16) throw new TypeError(`${label}: nested too deeply or cyclic`);
  if (value === null || typeof value === 'string' || typeof value === 'boolean' || Number.isFinite(value)) {
    return value;
  }
  if (Array.isArray(value)) return Array.from(value, child => copyData(child, label, depth + 1));
  if (typeof value !== 'object' || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    throw new TypeError(`${label}: expected finite JSON data`);
  }
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [
    key, copyData(child, `${label}.${key}`, depth + 1),
  ]));
}

function vector(value, keys) {
  const components = Array.isArray(value) ? value : keys.map(key => value?.[key]);
  return components.length === 3 && components.every(Number.isFinite);
}

function validateList(list, key) {
  if (!Array.isArray(list)) throw new TypeError(`${key}: expected array`);
  const ids = new Set();
  return Array.from(list, (raw, index) => {
    const label = `${key}[${index}]`;
    const item = copyData(raw, label);
    if (typeof item?.id !== 'string' || !item.id.trim() || ids.has(item.id)) {
      throw new TypeError(`${label}: missing or duplicate id`);
    }
    ids.add(item.id);
    if (!vector(item.position, ['x', 'y', 'z'])) throw new TypeError(`${label}: invalid position`);
    if (item.direction != null && !vector(item.direction, ['x', 'y', 'z'])) {
      throw new TypeError(`${label}: invalid direction`);
    }
    // Wave 26C descriptors use both SI-suffixed and legacy point-light
    // fields. Normalize the copied record only, before strict validation.
    if (item.radius === undefined && item.radiusM !== undefined) item.radius = item.radiusM;
    if (key === 'lightSockets') {
      if (item.radius === undefined) item.radius = item.range;
      if (item.energy === undefined) item.energy = item.intensity;
      if (item.color === undefined) item.color = item.colorHex;
      if (Number.isInteger(item.color) && item.color >= 0 && item.color <= 0xffffff) {
        item.color = '#' + item.color.toString(16).padStart(6, '0');
      }
      const hex = typeof item.color === 'string' && /^#?[0-9a-f]{6}$/i.test(item.color);
      const rgb = Array.isArray(item.color) ? item.color : [item.color?.r, item.color?.g, item.color?.b];
      if (!hex && !(rgb.length === 3 && rgb.every(n => Number.isFinite(n) && n >= 0 && n <= 255))) {
        throw new TypeError(`${label}: invalid color`);
      }
      if (!Number.isFinite(item.radius) || item.radius <= 0 || !Number.isFinite(item.energy) || item.energy <= 0) {
        throw new TypeError(`${label}: invalid radius or energy`);
      }
    }
    return item;
  });
}

export function extractFixtureSidecars(handle, entry, rawEntry, mod) {
  const sources = [handle, handle?.spec, entry, entry?.spec, rawEntry, rawEntry?.spec, mod, mod?.spec, mod?.default];
  const result = {};
  for (const key of ['lightSockets', 'vfxAnchors']) {
    const source = sources.find(candidate => candidate?.[key] !== undefined);
    if (source) result[key] = validateList(source[key], key);
  }
  return result;
}
