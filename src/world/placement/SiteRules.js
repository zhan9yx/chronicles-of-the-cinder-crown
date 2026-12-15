const fields = ['id', 'uses', 'biomes', 'requires', 'forbids', 'maxSlope', 'clearanceM', 'rings'];
const token = s => typeof s === 'string' && s.length > 0 && s.trim() === s;
const distance = n => Number.isFinite(n) && n >= 0;
const reject = reason => ({ ok: false, reason, ruleIds: [] });

function compile(row) {
  if (!row || Object.getPrototypeOf(row) !== Object.prototype ||
      Reflect.ownKeys(row).length !== fields.length) throw TypeError('Invalid site rule');
  const rule = {};
  for (const key of fields) {
    const field = Object.getOwnPropertyDescriptor(row, key);
    if (!field?.enumerable || !Object.hasOwn(field, 'value')) throw TypeError('Invalid site field ' + key);
    rule[key] = field.value;
  }
  if (!token(rule.id) || !distance(rule.maxSlope) || !distance(rule.clearanceM)) {
    throw TypeError('Invalid site rule');
  }
  for (const key of ['uses', 'biomes', 'requires', 'forbids', 'rings']) {
    const list = Array.isArray(rule[key]) && [...rule[key]];
    if (!list || !list.every(token) || new Set(list).size !== list.length ||
        (!list.length && key !== 'requires' && key !== 'forbids')) {
      throw TypeError('Invalid ' + key + ' in ' + row.id);
    }
    rule[key] = list;
  }
  if (rule.rings.some(r => !['R1', 'R2', 'R3'].includes(r)) ||
      rule.requires.some(tag => rule.forbids.includes(tag))) {
    throw TypeError('Invalid site constraints in ' + row.id);
  }
  return rule;
}

function deepwell(biome, tags, progress) {
  let underground = biome === 'deepwell' || tags.includes('deepwell');
  let floor;
  for (const tag of tags) {
    if (tag.startsWith('shaft:')) {
      underground = true;
      const shafts = progress?.discoveredSideShaftIds;
      if (tag.length === 6 || !Array.isArray(shafts) || !shafts.includes(tag.slice(6))) return 'shaft';
    }
    if (tag.startsWith('floor:') || /^F\d/.test(tag)) {
      const match = /^(?:floor:|F)(\d+)$/.exec(tag);
      if (!match || (floor !== undefined && floor !== Number(match[1]))) return 'floor';
      floor = Number(match[1]);
    }
  }
  if (!underground && floor === undefined) return null;
  floor ??= progress?.floor;
  if (!Number.isInteger(floor) || floor < 1 || floor > 100) return 'floor';
  const deepest = progress?.deepestReachedFloor;
  const shortcuts = progress?.unlockedShortcutFloors;
  if (Number.isInteger(deepest) && deepest >= floor && deepest <= 100) return null;
  return Array.isArray(shortcuts) && shortcuts.includes(floor) ? null : 'floor';
}

// WildernessPlanner.permitted is private. Keep its hard limits ahead of authored
// alternatives so a permissive rule cannot unlock a shaft or occupy a refuge.
function hazard(point, y, tide, progress) {
  if (!point || !token(point.biomeId) || point.biomeId.toLowerCase() === 'unknown' ||
      !Number.isFinite(y) || !Number.isFinite(point.waterLevelM) || !distance(point.slope) ||
      (point.roadFactor !== undefined && !distance(point.roadFactor)) ||
      (point.features !== undefined && (!Array.isArray(point.features) ||
        !Array.from(point.features).every(token)))) return 'unknown_terrain';
  if (point.anchorId) return 'anchor';
  if (point.roadFactor > 0.1) return 'road';
  if (point.isWater || y <= point.waterLevelM) return 'water';
  if (point.walkable !== true || point.isLava) return 'unwalkable';
  if (point.slope > 0.35) return 'slope';
  const tags = point.features ?? [];
  const biome = point.biomeId.toLowerCase();
  if (tags.includes('protected') || tags.includes('relay_camp')) return 'protected';
  if ((biome === 'coastal' || tags.includes('reef_cave')) &&
      tide?.isLowTide !== true && String(tide?.phase ?? tide).toLowerCase() !== 'low') return 'tide';
  if ((biome === 'volcanic' || biome === 'volcano') &&
      !tags.includes('fissure') && !tags.includes('lava_fissure')) return 'fissure';
  return deepwell(biome, tags, progress);
}

function mismatch(rule, point, clearanceM) {
  if (!rule.biomes.includes(point.biomeId)) return 'biome';
  if (point.slope > rule.maxSlope) return 'slope';
  if (rule.forbids.some(t => point.features?.includes(t))) return 'forbids';
  if (!rule.requires.every(t => point.features?.includes(t))) return 'requires';
  if (clearanceM !== undefined && (!distance(clearanceM) || clearanceM < rule.clearanceM)) return 'clearance';
  if (point.clearanceM !== undefined && (!distance(point.clearanceM) || point.clearanceM < rule.clearanceM)) {
    return 'clearance';
  }
  return null;
}

/**
 * Context carries use, the footprint classification, centre terrain and optional
 * probe samples. A single point can be evaluated directly as the site. Each
 * surviving rule must hold over the entire footprint, including its anchors.
 */
export function compileSiteRules(rows) {
  if (!Array.isArray(rows)) throw TypeError('Expected site rules');
  const seen = new Set(), byUse = new Map();
  for (const rule of Array.from(rows, compile).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)) {
    if (seen.has(rule.id)) throw TypeError('Duplicate site rule ' + rule.id);
    seen.add(rule.id);
    for (const use of rule.uses) {
      if (!byUse.has(use)) byUse.set(use, []);
      byUse.get(use).push(rule);
    }
  }

  function evaluate(site, context = {}) {
    const { use, ring, blocked, reason, probes = [], checkClearance } = context;
    if (blocked || ring === 'R0') return reject(reason || 'protected');
    if (!byUse.has(use)) return reject('use');
    const matches = byUse.get(use).filter(r => r.rings.includes(ring));
    if (!matches.length) return reject('ring');

    const center = Object.hasOwn(context, 'terrain') ? context.terrain : site;
    const y = center?.heightM === undefined ? site?.center?.y : center.heightM;
    const tide = context.tide ?? center?.tide, progress = context.progress ?? center?.progress;
    function testPoint(point) {
      const denied = hazard(point, point?.heightM === undefined ? y : point.heightM, tide, progress);
      if (denied) return denied;
      if (point.biomeId !== center.biomeId) return 'biome';
      // Compact the per-call list in place instead of allocating per probe.
      let count = 0, failure;
      for (const rule of matches) {
        const problem = mismatch(rule, point, context.clearanceM);
        if (problem) failure ??= problem;
        else matches[count++] = rule;
      }
      matches.length = count;
      return count ? null : failure;
    }
    const failure = testPoint(center);
    if (failure) return reject(failure);
    for (const point of probes) {
      const denied = testPoint(point);
      if (denied) return reject(denied);
    }
    const ruleIds = [];
    let firstFailure;
    for (const rule of matches) {
      const denied = checkClearance?.(rule.clearanceM);
      if (denied) firstFailure ??= denied;
      else ruleIds.push(rule.id);
    }
    return ruleIds.length ? { ok: true, ruleIds } : reject(firstFailure);
  }
  return Object.freeze({ evaluate });
}
