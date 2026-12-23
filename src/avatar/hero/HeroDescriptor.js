import schema from '../../../data/characters/hero_wearable.schema.json' with { type: 'json' };
import bindCage from '../../../data/characters/body_cage_8head_v1.json' with { type: 'json' };
import slots from '../../../data/characters/slot_mapping.json' with { type: 'json' };
import table from '../../../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const idPattern = new RegExp(schema.$defs.id.pattern);
const id = value => typeof value === 'string' && idPattern.test(value);
const triple = value => Array.isArray(value) && value.length === 3 && [0, 1, 2].every(i => Number.isFinite(value[i]));
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const unique = values => Array.isArray(values) && !values.includes(undefined) && new Set(values).size === values.length;
// Reject impossible coordinates before socket resampling or allocating cloth grids.
const bindLimit = 2 * bindCage.heightM;
const cellLimit = Math.ceil(bindLimit / bindCage.voxelSizeMeters);
const permitted = new Set(table.materials.filter(m => !m.isFluidPlaceholder &&
  !['unknown_solid', 'matte_voxel', 'skin_living', 'eyelid_skin', 'eye_cornea'].includes(m.key)).map(m => m.key));
for (const [alias, key] of Object.entries(table.aliases)) {
  if (permitted.has(key)) permitted.add(alias);
}

const regions = {
  head: ['HEAD'], neck: ['NECK'], chest: ['CHEST', 'BACK'], spine: ['ABDOMEN', 'BACK', 'CHEST'],
  pelvis: ['PELVIS', 'ABDOMEN'],
};
for (const side of ['L', 'R']) {
  for (const [segment, region] of Object.entries({
    shoulder: 'UPPER_ARM', upperArm: 'UPPER_ARM', forearm: 'FOREARM', hand: 'HAND',
    thigh: 'THIGH', shin: 'SHIN', foot: 'FOOT',
  })) regions[segment + '.' + side] = [region + '_' + side];
}

function checkFields(value, definition, path, errors) {
  if (!record(value)) {
    errors.push(path + ' must be an object');
    return false;
  }
  for (const key of Object.keys(value)) {
    if (!Object.hasOwn(definition.properties, key)) {
      errors.push(path + '.' + key + ' is not part of the wearable contract');
      return false;
    }
  }
  for (const key of definition.required) {
    if (!Object.hasOwn(value, key)) {
      errors.push(path + '.' + key + ' is required');
      return false;
    }
  }
  return true;
}

function checkFit(fit, cage, errors) {
  if (!checkFields(fit, schema.properties.fit, 'fit', errors)) return;
  const socket = cage?.sockets?.find(s => s.id === fit.socketId);
  if (!id(fit.socketId) || !triple(socket?.position) || !triple(fit.referencePositionM) ||
      fit.referencePositionM.some(n => Math.abs(n) > bindLimit)) {
    errors.push('fit requires a known socketId and finite referencePositionM');
  }
  const scale = cage?.heightM / fit.referenceHeightM;
  if (!Number.isFinite(fit.referenceHeightM) || !Number.isFinite(scale) || scale < 0.88 - 1e-9 || scale > 1.14 + 1e-9) {
    errors.push('fit referenceHeightM must keep the socket scale in [0.88, 1.14]');
  }
}

function checkSlot(garment, errors) {
  const { hostSlot, mountSlot, layer } = garment;
  if (!schema.properties.mountSlot.enum.includes(mountSlot)) {
    errors.push('mountSlot must be one canonical slot');
    return;
  }
  const slot = mountSlot === 'footwear' ? 'foot.L' : mountSlot;
  if (!slots.mountSlots[slot].allowedLayers.includes(layer)) errors.push('invalid layer for ' + mountSlot);
  if (Object.hasOwn(garment, 'hostSlot') && (!schema.properties.hostSlot.enum.includes(hostSlot) ||
    !slots.hostSlotMappings[hostSlot].allowedMountSlots.includes(slot))) {
    errors.push('hostSlot does not accept ' + mountSlot);
  }
  if (mountSlot === 'cape') {
    const panel = garment.clothPanel;
    if (checkFields(panel, schema.properties.clothPanel, 'clothPanel', errors) &&
        (panel.pinnedEdge !== 'top' || !Number.isFinite(panel.minClearanceM) ||
        panel.minClearanceM < schema.properties.clothPanel.properties.minClearanceM.minimum)) {
      errors.push('clothPanel needs a top pinnedEdge and minClearanceM >= 0.025');
    }
  } else if (Object.hasOwn(garment, 'clothPanel')) {
    errors.push('clothPanel requires mountSlot cape');
  }
}

function cellFault(v, bone) {
  if (!Number.isSafeInteger(v.x) || !Number.isSafeInteger(v.y) || !Number.isSafeInteger(v.z) ||
      Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) > cellLimit ||
      ('dy' in v && (!Number.isFinite(v.dy) || v.dy < 0 || v.dy >= 1))) return 'invalid bind grid coordinates';
  if (v.bone !== bone || !regions[bone].includes(v.region)) return 'bone/region mismatch for ' + bone;
  if (!Number.isInteger(v.color) || v.color < 0 || v.color > 0xffffff) return 'expected 24-bit color';
  if (!permitted.has(v.material)) return 'invalid wearable material ' + v.material;
  if ('cloth' in v && typeof v.cloth !== 'boolean') return 'cloth must be boolean';
  return null;
}

function checkParts(garment, cage, errors) {
  const parts = garment.wearableParts;
  if (!Array.isArray(parts) || !parts.length) {
    errors.push('wearableParts must be a non-empty array of bone segments');
    return;
  }
  const bones = new Set();
  let clothMinY = Infinity;
  let clothMaxY = -Infinity;
  const pinXs = new Set();
  for (const [index, part] of parts.entries()) {
    const path = 'wearableParts[' + index + ']';
    if (!checkFields(part, schema.$defs.part, path, errors)) return;
    const { bone, voxels } = part;
    if (!schema.$defs.bone.enum.includes(bone) || !cage.bones.some(b => b.id === bone) || bones.has(bone)) {
      errors.push(path + ' requires one distinct cage bone, got ' + bone);
      return;
    }
    bones.add(bone);
    if (!Array.isArray(voxels) || !voxels.length) {
      errors.push(path + '.voxels must contain actual bind cells');
      return;
    }
    for (let i = 0; i < voxels.length; i++) {
      const v = voxels[i];
      const at = path + '.voxels[' + i + ']';
      if (!checkFields(v, schema.$defs.voxel, at, errors)) return;
      const fault = cellFault(v, bone);
      if (fault) {
        errors.push(at + ' ' + fault);
        return;
      }
      if (!v.cloth) continue;
      if (garment.mountSlot !== 'cape' || bone !== 'chest' || v.region !== 'BACK' || v.z >= 0) {
        errors.push(at + ' moving cloth must be a rear cape sheet on chest/BACK');
        return;
      }
      if (v.y > clothMaxY) pinXs.clear();
      clothMaxY = Math.max(clothMaxY, v.y);
      clothMinY = Math.min(clothMinY, v.y);
      if (v.y === clothMaxY) pinXs.add(v.x);
    }
  }
  if (garment.mountSlot === 'cape' && (pinXs.size < 2 || clothMinY >= clothMaxY)) {
    errors.push('cape needs a real pinned top edge and a free hem');
  }
}

/** Pure data check. Geometry coverage and collisions are measured on the actual wearer by HeroFit. */
export function validateHeroDescriptor(garment, cage = bindCage) {
  const errors = [];
  if (!checkFields(garment, schema, 'wearable', errors)) return { ok: false, errors };
  if (!id(garment.id)) errors.push('invalid wearable id');
  if ('name' in garment && (typeof garment.name !== 'string' || !garment.name.trim())) errors.push('invalid name');
  if (garment.rigSchema !== schema.properties.rigSchema.const) errors.push('expected voxel_v3_wearable rigSchema');
  if (garment.cageId !== bindCage.id || cage?.id !== garment.cageId || !Array.isArray(cage.bones) ||
      cage.voxelSizeMeters !== bindCage.voxelSizeMeters ||
      ('voxelSizeMeters' in garment && garment.voxelSizeMeters !== cage.voxelSizeMeters)) {
    errors.push('expected the 1 cm body_cage_8head_v1 bind grid');
    return { ok: false, errors };
  }
  checkSlot(garment, errors);
  for (const key of ['exclusions', 'accommodations']) {
    if (key in garment && (!unique(garment[key]) || !garment[key].every(id))) errors.push('invalid ' + key);
  }
  if ('fit' in garment) checkFit(garment.fit, cage, errors);
  const masks = garment.occludesBodyRegions;
  if (!unique(masks) || !masks.every(r => schema.properties.occludesBodyRegions.items.enum.includes(r) &&
      !cage.protectedRegions?.includes(r))) errors.push('occludesBodyRegions contains a protected, unknown or duplicate region');
  checkParts(garment, cage, errors);
  return { ok: !errors.length, errors };
}

export function assertHeroDescriptor(garment, cage) {
  const { ok, errors } = validateHeroDescriptor(garment, cage);
  if (!ok) throw Object.assign(new TypeError(errors.join(' | ')), { code: 'INVALID_HERO_DESCRIPTOR' });
  return garment;
}
