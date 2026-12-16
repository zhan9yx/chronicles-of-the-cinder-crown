// Pure local geometry inputs. Region, generator version and world seed belong
// to the caller's WorldRngStreams.ecology stream. The ID is the placement ID.
const forms = ['tree', 'shrub', 'reed', 'floating', 'log', 'stump'];
const fields = ['minAge', 'heightM', 'radiusM', 'firstBranchM', 'branchCount', 'leafDensity', 'flex'];
const unit = n => Number.isFinite(n) && n >= 0 && n <= 1;
const metres = n => Number.isFinite(n) && n >= 0.001 && n <= 10000;

function check(ok, field) {
  if (!ok) throw new TypeError('Plant habit: ' + field);
}

function dataField(data, key) {
  const field = Object.getOwnPropertyDescriptor(data, key);
  return field?.enumerable && Object.hasOwn(field, 'value');
}

function record(data, keys, name) {
  check(data && Object.getPrototypeOf(data) === Object.prototype &&
    Reflect.ownKeys(data).every(key => keys.includes(key) && dataField(data, key)), name);
}

function list(data, min, max, name) {
  check(Array.isArray(data) && Object.getPrototypeOf(data) === Array.prototype &&
    data.length >= min && data.length <= max && Reflect.ownKeys(data).length === data.length + 1, name);
  for (let i = 0; i < data.length; i++) check(dataField(data, i), name);
}

function range(pair, valid, name) {
  list(pair, 2, 2, name);
  check(valid(pair[0]) && valid(pair[1]) && pair[0] <= pair[1], name);
}

// Check every stage, even when the current plant is still a sapling.
function stageAt(profile, age) {
  record(profile, ['form', 'stages'], 'profile');
  const { form, stages } = profile;
  check(forms.includes(form), 'form');
  list(stages, 1, 64, 'stages');
  const clump = ['shrub', 'reed', 'floating'].includes(form);
  let active;
  for (let i = 0; i < stages.length; i++) {
    const stage = stages[i];
    const path = 'stages[' + i + ']';
    record(stage, fields, path);
    check(Number.isFinite(stage.minAge) && (i === 0 ? stage.minAge === 0 :
      stage.minAge > stages[i - 1].minAge), path + '.minAge');
    range(stage.heightM, metres, path + '.heightM');
    range(stage.radiusM, metres, path + '.radiusM');
    range(stage.branchCount, n => Number.isInteger(n) && n >= (clump ? 1 : 0) && n <= 256,
      path + '.branchCount');
    range(stage.leafDensity, unit, path + '.leafDensity');
    range(stage.flex, unit, path + '.flex');
    if (form === 'tree') {
      // Reserve at least a millimetre of crown even at the shortest height.
      range(stage.firstBranchM, n => metres(n) && n <= stage.heightM[0] - 0.001, path + '.firstBranchM');
    } else if (Object.hasOwn(stage, 'firstBranchM')) {
      range(stage.firstBranchM, n => n === 0, path + '.firstBranchM');
    }
    if (age >= stage.minAge) active = stage;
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
  record(habitat, ['moisture', 'competition', 'exposure'], 'habitat');
  const { moisture = 0.52, competition = 0, exposure = 0 } = habitat;
  check([moisture, competition, exposure].every(unit), 'habitat factors');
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
