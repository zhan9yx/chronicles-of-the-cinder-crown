// Pure local geometry inputs. Region, generator version and world seed belong
// to the caller's WorldRngStreams.ecology stream. The ID is the placement ID.
const forms = ['tree', 'shrub', 'reed', 'floating', 'log', 'stump'];
const fields = ['minAge', 'heightM', 'radiusM', 'firstBranchM', 'branchCount', 'leafDensity', 'flex'];
const habitatFields = ['moisture', 'competition', 'exposure'];
const clumps = ['shrub', 'reed', 'floating'];
const dangerousKeys = new Set(['__proto__', 'constructor', 'prototype']);
const unit = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1;
const metres = n => typeof n === 'number' && Number.isFinite(n) && n >= 0.001 && n <= 10000;
const cleanZero = n => (n === 0 ? 0 : n);

function check(ok, field) {
  if (!ok) throw new TypeError('Plant habit: ' + field);
}

function reject(reason, field) {
  return Object.freeze({ ok: false, reason, field });
}

function isPlain(data, allowNullProto) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const proto = Object.getPrototypeOf(data);
  return proto === Object.prototype || (allowNullProto && proto === null);
}

function checkRecord(data, keys, allowNullProto) {
  if (!isPlain(data, allowNullProto)) return 'invalid';
  for (const key of Reflect.ownKeys(data)) {
    if (typeof key !== 'string') return 'invalid_field_key';
    if (dangerousKeys.has(key)) return 'dangerous_property';
    const desc = Object.getOwnPropertyDescriptor(data, key);
    if (!desc) return 'invalid';
    if (!Object.hasOwn(desc, 'value')) return 'accessor_property';
    if (!desc.enumerable) return 'non_enumerable_property';
    if (!keys.includes(key)) return 'unknown_field';
  }
  return null;
}

function checkList(data, min, max) {
  if (!Array.isArray(data) || Object.getPrototypeOf(data) !== Array.prototype ||
      data.length < min || data.length > max || Reflect.ownKeys(data).length !== data.length + 1) {
    return 'invalid';
  }
  for (let i = 0; i < data.length; i++) {
    const desc = Object.getOwnPropertyDescriptor(data, i);
    if (!desc) return 'invalid';
    if (!Object.hasOwn(desc, 'value')) return 'accessor_property';
    if (!desc.enumerable) return 'non_enumerable_property';
  }
  return null;
}

function checkRange(pair, valid) {
  const err = checkList(pair, 2, 2);
  if (err) return err === 'invalid' ? 'invalid_stage_range' : err;
  const lo = Object.getOwnPropertyDescriptor(pair, 0).value;
  const hi = Object.getOwnPropertyDescriptor(pair, 1).value;
  if (!valid(lo) || !valid(hi) || lo > hi) return 'invalid_stage_range';
  return null;
}

/**
 * Validates and copies a pure-data `{ form, stages }` plant habit profile
 * without invoking getters or throwing. Returns `{ ok: true, value }` or
 * frozen `{ ok: false, reason, field }`.
 */
export function validatePlantProfile(profile, allowNullProto = false) {
  const recErr = checkRecord(profile, ['form', 'stages'], allowNullProto);
  if (recErr) return reject(recErr === 'invalid' ? 'invalid_profile' : recErr, 'profile');
  const form = Object.getOwnPropertyDescriptor(profile, 'form')?.value;
  if (typeof form !== 'string' || !forms.includes(form)) return reject('invalid_form', 'form');
  const rawStages = Object.getOwnPropertyDescriptor(profile, 'stages')?.value;
  const listErr = checkList(rawStages, 1, 64);
  if (listErr) return reject(listErr === 'invalid' ? 'invalid_stages' : listErr, 'stages');
  const clump = clumps.includes(form);
  const stages = [];
  let prevMinAge = -Infinity;
  for (let i = 0; i < rawStages.length; i++) {
    const stage = Object.getOwnPropertyDescriptor(rawStages, i).value;
    const path = 'stages[' + i + ']';
    const stageErr = checkRecord(stage, fields, allowNullProto);
    if (stageErr) return reject(stageErr === 'invalid' ? 'invalid_stage' : stageErr, path);
    const minAge = Object.getOwnPropertyDescriptor(stage, 'minAge')?.value;
    if (typeof minAge !== 'number' || !Number.isFinite(minAge) ||
        (i === 0 ? minAge !== 0 : minAge <= prevMinAge)) {
      return reject('invalid_stage_order', path + '.minAge');
    }
    prevMinAge = minAge;
    const heightErr = checkRange(stage.heightM, metres);
    if (heightErr) return reject(heightErr, path + '.heightM');
    const radiusErr = checkRange(stage.radiusM, metres);
    if (radiusErr) return reject(radiusErr, path + '.radiusM');
    const branchErr = checkRange(stage.branchCount,
      n => typeof n === 'number' && Number.isInteger(n) && n >= (clump ? 1 : 0) && n <= 256);
    if (branchErr) return reject(branchErr, path + '.branchCount');
    const leafErr = checkRange(stage.leafDensity, unit);
    if (leafErr) return reject(leafErr, path + '.leafDensity');
    const flexErr = checkRange(stage.flex, unit);
    if (flexErr) return reject(flexErr, path + '.flex');
    const hasFirstBranch = Object.hasOwn(stage, 'firstBranchM');
    if (form === 'tree') {
      // Reserve at least a millimetre of crown even at the shortest height.
      const firstErr = checkRange(stage.firstBranchM, n => metres(n) && n <= stage.heightM[0] - 0.001);
      if (firstErr) return reject(firstErr, path + '.firstBranchM');
    } else if (hasFirstBranch) {
      const firstErr = checkRange(stage.firstBranchM, n => n === 0);
      if (firstErr) return reject(firstErr, path + '.firstBranchM');
    }
    const normalized = {
      minAge: cleanZero(minAge),
      heightM: [cleanZero(stage.heightM[0]), cleanZero(stage.heightM[1])],
      radiusM: [cleanZero(stage.radiusM[0]), cleanZero(stage.radiusM[1])],
      branchCount: [cleanZero(stage.branchCount[0]), cleanZero(stage.branchCount[1])],
      leafDensity: [cleanZero(stage.leafDensity[0]), cleanZero(stage.leafDensity[1])],
      flex: [cleanZero(stage.flex[0]), cleanZero(stage.flex[1])],
    };
    if (form === 'tree' || hasFirstBranch) {
      normalized.firstBranchM = [cleanZero(stage.firstBranchM[0]), cleanZero(stage.firstBranchM[1])];
    }
    stages.push(normalized);
  }
  return { ok: true, value: { form, stages } };
}

/**
 * Validates and normalizes an optional `{ moisture, competition, exposure }`
 * habitat record without invoking getters or throwing.
 */
export function validatePlantHabitat(habitat, allowNullProto = false) {
  const recErr = checkRecord(habitat, habitatFields, allowNullProto);
  if (recErr) return reject(recErr === 'invalid' ? 'invalid_habitat' : recErr, 'habitat');
  const rawMoisture = Object.getOwnPropertyDescriptor(habitat, 'moisture')?.value;
  const rawCompetition = Object.getOwnPropertyDescriptor(habitat, 'competition')?.value;
  const rawExposure = Object.getOwnPropertyDescriptor(habitat, 'exposure')?.value;
  const moisture = rawMoisture === undefined ? 0.52 : rawMoisture;
  const competition = rawCompetition === undefined ? 0 : rawCompetition;
  const exposure = rawExposure === undefined ? 0 : rawExposure;
  if (!unit(moisture) || !unit(competition) || !unit(exposure)) {
    return reject('invalid_habitat', 'habitat factors');
  }
  return {
    ok: true,
    value: {
      moisture: cleanZero(moisture),
      competition: cleanZero(competition),
      exposure: cleanZero(exposure),
    },
  };
}

// Check every stage, even when the current plant is still a sapling.
function stageAt(profile, age) {
  const checked = validatePlantProfile(profile);
  check(checked.ok, checked.field);
  const { stages } = checked.value;
  let active;
  for (let i = 0; i < stages.length; i++) {
    if (age >= stages[i].minAge) active = stages[i];
  }
  return active;
}

const interpolate = ([lo, hi], t) => Math.min(hi, lo + (hi - lo) * t);
const integer = ([lo, hi], t) => Math.min(hi, lo + Math.floor((hi - lo + 1) * t));

// Move a quantile towards one end of its authored interval. Constant ranges
// stay constant, including a dormant plant's zero leaf cover.
function bias(t, amount) {
  return amount < 0 ? t * (1 + amount) : t + (1 - t) * amount;
}

function contacts(form, radius, branches, random) {
  // End supports of the horizontal bole, prior to the placement yaw.
  if (form === 'log') return [[-radius, 0, 0], [radius, 0, 0]];
  const woody = form === 'tree' || form === 'stump';
  const count = woody ? integer([4, 8], random()) : branches;
  const phase = random() * Math.PI * 2;
  const spread = radius * (form === 'tree' ? 0.38 + 0.32 * random() :
    form === 'stump' ? 1.75 + 0.85 * random() : 0.78);
  return Array.from({ length: count }, (_, i) => {
    // Buttresses occupy separate sectors. Clonal shoots fill equal-area
    // annuli on a golden-angle spiral instead of lining up on a ring.
    const angle = phase + (woody ? (i + 0.5 * random()) * 2 * Math.PI / count :
      i * Math.PI * (3 - Math.sqrt(5)) + 0.3 * random());
    const r = spread * (woody ? 0.72 + 0.28 * random() : Math.sqrt((i + random()) / count));
    return [r * Math.cos(angle) || 0, 0, r * Math.sin(angle) || 0];
  });
}

class DrawError extends Error {}

function stream(rng, label) {
  let child;
  return () => {
    try {
      child ??= rng.fork(label);
      if (child !== rng) {
        const t = child.nextFloat();
        if (unit(t) && t < 1) return t;
      }
    } catch (cause) {
      throw new DrawError(label, { cause });
    }
    throw new DrawError(label);
  };
}

/**
 * A profile is {form, stages} ordered by inclusive minAge starting at zero.
 * Age uses the species' own time scale. Each stage supplies [min,max] ranges
 * for heightM, radiusM, branchCount, leafDensity and flex, plus firstBranchM
 * for trees. Counts denote primary limbs, shoots or fungal growth sites.
 * Radius is crown/patch radius, stump wood radius or half the fallen length.
 * Moisture, stand competition, exposure, leaf cover and flexibility are 0..1.
 * Local Y=0 is the support plane (still water for floating plants).
 * Limit a profile to 64 stages and a plant to 256 primary growth sites.
 * Invalid declarations throw. Failed host draws return {ok:false,reason}.
 */
export function samplePlantHabit(profile, { id, age, habitat = {}, rng } = {}) {
  check(typeof id === 'string' && id.length > 0 && id.trim() === id, 'id');
  check(Number.isFinite(age) && age >= 0, 'age');
  const stage = stageAt(profile, age);
  const { form } = profile;
  const env = validatePlantHabitat(habitat);
  check(env.ok, env.field);
  const { moisture, competition, exposure } = env.value;
  check(typeof rng?.fork === 'function', 'rng.fork');

  const key = 'habit/' + form + '/' + id + '/';
  try {
    const growth = stream(rng, key + 'growth');
    const canopy = stream(rng, key + 'canopy');
    const vigour = 0.45 * (moisture - 0.52) - 0.32 * exposure;
    const size = bias(growth(), vigour);
    const heightM = interpolate(stage.heightM, size);
    const radiusM = interpolate(stage.radiusM, bias(0.35 * size + 0.65 * growth(), -0.4 * competition));
    const firstBranchM = form === 'tree' ?
      interpolate(stage.firstBranchM, bias(growth(), 0.68 * competition)) : 0;
    const branchCount = integer(stage.branchCount, bias(canopy(), vigour - 0.3 * competition));
    const leafDensity = interpolate(stage.leafDensity, bias(canopy(), vigour - 0.25 * competition));
    const flex = interpolate(stage.flex, growth());
    const rootOffsets = contacts(form, radiusM, branchCount, stream(rng, key + 'roots'));
    return { id, form, heightM, radiusM, firstBranchM, rootOffsets, branchCount, leafDensity, flex };
  } catch (error) {
    // Forks are disposable. A failed host draw publishes no partial habit.
    if (error instanceof DrawError) return { ok: false, reason: 'habit_rng' };
    throw error;
  }
}
