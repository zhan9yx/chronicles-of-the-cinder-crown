/**
 * @file src/avatar/ExpressionBinding.js
 * Shared, lazy, generation-guarded facial expression binding wrapping
 * `RouteCPackAdapter.loadAndApplyRaceFacialExpressions` and `FacialExpressionRig`.
 *
 * Guarantees:
 * - Zero eager pack loading or rig allocation on construction.
 * - Strict 1-to-1 entry ID, explicit race/subrace mapping, and facial morphology
 *   validation across the 17 canonical `pack_c7_race_facial_expressions` entries.
 * - Zero silent fallback to `human` or `entries[0]` on unknown or mismatched inputs.
 * - Borrows caller-owned `pack`, `packLoader`, `adapter`, `head`, and `avatar`
 *   without mutating or disposing them; verifies live ownership and rejects
 *   foreign facial layers on the same head node.
 * - Synchronous `setExpression`, `update`, and idempotent `dispose`; async loads
 *   are guarded by monotonic generation counters so stale or mismatched candidates
 *   are always disposed without touching the active face.
 * - First-person and occlusion suppression: tags attached meshes with
 *   `userData.boneId = 'head'`, `castShadow = false`, and no-op `raycast`,
 *   notifies `FirstPersonViewmodel` via `avatar-outfit`, enforces `root.visible`
 *   against LOD visibility flips, and supports `preserveOriginalEyes` and `slotMask`.
 */

import { replacementSystem } from '../core/asset_runtime/WorldAssetPolicy.js';
import {
  RENDER_DOMAINS,
  getObjectRenderDomain,
} from '../engine/hybrid/RenderDomainPolicy.js';
import {
  EXPRESSION_STATES,
  EXPRESSION_STATE_ALIASES,
  createFacialExpressionRig,
  resolveRaceFacialProfile,
} from '../engine/hybrid/FacialExpressionLayer3D.js';
import {
  ROUTE_C_C7_PACK_IDS,
  C7_EMOTION_TO_CANONICAL_STATE,
  createRouteCPackAdapter,
} from '../engine/hybrid/RouteCPackAdapter.js';

const FACE_PACK_ID = ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS;
const HEROIC_VOXEL_SIZE_M = 0.036;
const PORTRAIT_HEAD_RATIO = 0.78;
const PORTRAIT_FACE_FRONT_Z_M = 0.17;
const PORTRAIT_EYE_CLEARANCE_M = 0.0012;
const MAX_ANCESTOR_DEPTH = 64;
const VALID_SLOT_NAMES = new Set(['brow', 'eyelid', 'mouth']);
const NOOP_RAYCAST = () => {};

const PUPIL_SHAPE_TO_C7 = Object.freeze({
  round: 'round_voxel',
  round_voxel: 'round_voxel',
  slit_vertical: 'vertical_slit',
  vertical_slit: 'vertical_slit',
  glowing_solid: 'luminous_solid',
  luminous_solid: 'luminous_solid',
  amber_horizontal: 'amber_horizontal',
});

function makeEntrySpec(spec) {
  return Object.freeze({
    ...spec,
    avatarBodyRaceIds: Object.freeze([...spec.avatarBodyRaceIds]),
    raceIds: Object.freeze([...spec.raceIds]),
    subraceIds: Object.freeze([...(spec.subraceIds || [])]),
    parentRaceIds: Object.freeze([...(spec.parentRaceIds || [])]),
  });
}

/**
 * Closed explicit table of the 17 entries in `pack_c7_race_facial_expressions`.
 * Unpaired species (such as `beastkin_silverwolf_vanguard`, which has no wolfkin
 * C7 entry) are intentionally excluded so they never cross-race map onto `catfolk`
 * or fall back to `human`.
 */
const C7_ENTRY_SPECS = Object.freeze({
  c7_face_human: makeEntrySpec({
    entryId: 'c7_face_human',
    raceKey: 'human',
    lexiconKey: 'race.human',
    profileRaceId: 'human',
    playableRaceId: 'human',
    avatarBodyRaceIds: ['human', 'otherworld_star_traveler'],
    raceIds: ['human', 'otherworld_star_traveler'],
    subraceIds: [
      'heartlands_human',
      'cormyr_noble_human',
      'morningstar_human',
      'steppe_nomad_human',
      'summoned_star_drifter',
    ],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: false,
  }),
  c7_face_elf: makeEntrySpec({
    entryId: 'c7_face_elf',
    raceKey: 'elf',
    lexiconKey: 'race.elf',
    profileRaceId: 'elf',
    playableRaceId: 'elf',
    avatarBodyRaceIds: ['elf'],
    raceIds: ['elf'],
    subraceIds: ['high_elf', 'wood_elf'],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: true,
  }),
  c7_face_drow: makeEntrySpec({
    entryId: 'c7_face_drow',
    raceKey: 'drow',
    lexiconKey: 'race.drow',
    profileRaceId: 'drow',
    playableRaceId: 'elf',
    avatarBodyRaceIds: ['elf', 'drow'],
    raceIds: ['drow'],
    parentRaceIds: ['elf'],
    subraceIds: ['drow', 'underlands_drow', 'underdark_drow'],
    pupilShape: 'vertical_slit',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: true,
  }),
  c7_face_dwarf: makeEntrySpec({
    entryId: 'c7_face_dwarf',
    raceKey: 'dwarf',
    lexiconKey: 'race.dwarf',
    profileRaceId: 'dwarf',
    playableRaceId: 'dwarf',
    avatarBodyRaceIds: ['dwarf', 'hearth_dwarf_gourmet_smith'],
    raceIds: ['dwarf', 'hearth_dwarf_gourmet_smith'],
    subraceIds: [
      'shield_dwarf',
      'gold_dwarf',
      'mountain_dwarf',
      'hill_dwarf',
      'adamant_wok_hearth_dwarf',
    ],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: false,
    hasBeard: true,
    hasMovableEars: false,
  }),
  c7_face_duergar: makeEntrySpec({
    entryId: 'c7_face_duergar',
    raceKey: 'duergar',
    lexiconKey: 'race.duergar',
    profileRaceId: 'duergar',
    playableRaceId: 'dwarf',
    avatarBodyRaceIds: ['dwarf', 'duergar'],
    raceIds: ['duergar'],
    parentRaceIds: ['dwarf'],
    subraceIds: ['duergar', 'grey_dwarf', 'deep_dwarf'],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: false,
    hasBeard: true,
    hasMovableEars: false,
  }),
  c7_face_halfling: makeEntrySpec({
    entryId: 'c7_face_halfling',
    raceKey: 'halfling',
    lexiconKey: 'race.halfling',
    profileRaceId: 'halfling',
    playableRaceId: 'halfling',
    avatarBodyRaceIds: ['halfling'],
    raceIds: ['halfling'],
    subraceIds: ['lightfoot_halfling', 'strongheart_halfling'],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: false,
  }),
  c7_face_half_orc: makeEntrySpec({
    entryId: 'c7_face_half_orc',
    raceKey: 'half_orc',
    lexiconKey: 'race.half_orc',
    profileRaceId: 'half_orc',
    playableRaceId: 'half_orc',
    avatarBodyRaceIds: ['half_orc'],
    raceIds: ['half_orc', 'half-orc'],
    subraceIds: ['ironthorn_half_orc'],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: true,
    hasBeard: false,
    hasMovableEars: false,
  }),
  c7_face_half_elf: makeEntrySpec({
    entryId: 'c7_face_half_elf',
    raceKey: 'half_elf',
    lexiconKey: 'race.half_elf',
    profileRaceId: 'half_elf',
    playableRaceId: 'half_elf',
    avatarBodyRaceIds: ['half_elf', 'half_elf_leyline_scholar'],
    raceIds: ['half_elf', 'half-elf', 'half_elf_leyline_scholar'],
    subraceIds: [
      'high_half_elf',
      'wood_half_elf',
      'drow_half_elf',
      'diplomat_half_elf',
      'aurora_starleaf_half_elf',
    ],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: true,
  }),
  c7_face_gnome: makeEntrySpec({
    entryId: 'c7_face_gnome',
    raceKey: 'gnome',
    lexiconKey: 'race.gnome',
    profileRaceId: 'gnome',
    playableRaceId: 'gnome',
    avatarBodyRaceIds: ['gnome'],
    raceIds: ['gnome'],
    subraceIds: ['rock_gnome', 'forest_gnome'],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: true,
  }),
  c7_face_saltcave_gnome: makeEntrySpec({
    entryId: 'c7_face_saltcave_gnome',
    raceKey: 'saltcave_gnome',
    lexiconKey: 'race.saltcave_gnome',
    profileRaceId: 'saltcave_gnome',
    playableRaceId: 'gnome',
    avatarBodyRaceIds: ['gnome', 'saltcave_gnome'],
    raceIds: ['saltcave_gnome', 'deep_gnome', 'svirfneblin'],
    parentRaceIds: ['gnome'],
    subraceIds: ['saltcave_gnome', 'deep_gnome', 'svirfneblin'],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: true,
  }),
  c7_face_tiefling: makeEntrySpec({
    entryId: 'c7_face_tiefling',
    raceKey: 'tiefling',
    lexiconKey: 'race.tiefling',
    profileRaceId: 'tiefling',
    playableRaceId: 'tiefling',
    avatarBodyRaceIds: ['tiefling'],
    raceIds: ['tiefling'],
    subraceIds: [
      'asmodeus_tiefling',
      'mephistopheles_tiefling',
      'zariel_tiefling',
      'cinder_tiefling',
    ],
    pupilShape: 'luminous_solid',
    hasSnout: false,
    hasTusks: true,
    hasBeard: false,
    hasMovableEars: true,
  }),
  c7_face_dragonborn: makeEntrySpec({
    entryId: 'c7_face_dragonborn',
    raceKey: 'dragonborn',
    lexiconKey: 'race.dragonborn',
    profileRaceId: 'dragonborn',
    playableRaceId: 'dragonborn',
    avatarBodyRaceIds: ['dragonborn'],
    raceIds: ['dragonborn'],
    subraceIds: [
      'red_dragonborn',
      'blue_dragonborn',
      'silver_dragonborn',
      'bronze_dragonborn',
      'ancient_dragonborn',
    ],
    pupilShape: 'vertical_slit',
    hasSnout: true,
    hasTusks: true,
    hasBeard: false,
    hasMovableEars: false,
  }),
  c7_face_clifferry_folk: makeEntrySpec({
    entryId: 'c7_face_clifferry_folk',
    raceKey: 'clifferry_folk',
    lexiconKey: 'race.clifferry_folk',
    profileRaceId: 'clifferry_folk',
    playableRaceId: 'githyanki',
    avatarBodyRaceIds: ['githyanki', 'clifferry_folk'],
    raceIds: ['clifferry_folk', 'githyanki'],
    subraceIds: ['astral_bladekin'],
    pupilShape: 'vertical_slit',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: true,
  }),
  c7_face_lampborn: makeEntrySpec({
    entryId: 'c7_face_lampborn',
    raceKey: 'lampborn',
    lexiconKey: 'race.lampborn',
    profileRaceId: 'lampborn',
    playableRaceId: 'aasimar',
    avatarBodyRaceIds: ['aasimar', 'lampborn'],
    raceIds: ['lampborn', 'aasimar'],
    subraceIds: ['protector_aasimar', 'dawn_aasimar'],
    pupilShape: 'luminous_solid',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: false,
  }),
  c7_face_ridgeborn: makeEntrySpec({
    entryId: 'c7_face_ridgeborn',
    raceKey: 'ridgeborn',
    lexiconKey: 'race.ridgeborn',
    profileRaceId: 'ridgeborn',
    playableRaceId: 'goliath',
    avatarBodyRaceIds: ['goliath', 'ridgeborn'],
    raceIds: ['ridgeborn', 'goliath'],
    subraceIds: ['frostspine_goliath'],
    pupilShape: 'round_voxel',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: false,
  }),
  c7_face_catfolk: makeEntrySpec({
    entryId: 'c7_face_catfolk',
    raceKey: 'catfolk',
    lexiconKey: 'race.catfolk',
    profileRaceId: 'catfolk',
    playableRaceId: 'beastkin_ambercat_scout',
    avatarBodyRaceIds: ['beastkin_ambercat_scout', 'catfolk', 'tabaxi'],
    raceIds: ['catfolk', 'beastkin_ambercat_scout', 'tabaxi', 'feline_folk'],
    subraceIds: ['sunwhisker_ambercat', 'ambercat_beastkin'],
    pupilShape: 'vertical_slit',
    hasSnout: true,
    hasTusks: true,
    hasBeard: false,
    hasMovableEars: true,
  }),
  c7_face_woodland_giant: makeEntrySpec({
    entryId: 'c7_face_woodland_giant',
    raceKey: 'woodland_giant',
    lexiconKey: 'race.woodland_giant',
    profileRaceId: 'woodland_giant',
    playableRaceId: 'goliath',
    avatarBodyRaceIds: ['goliath', 'woodland_giant'],
    raceIds: ['woodland_giant', 'firbolg', 'forest_giant_kin'],
    subraceIds: ['firbolg', 'forest_giant_kin'],
    pupilShape: 'amber_horizontal',
    hasSnout: false,
    hasTusks: false,
    hasBeard: false,
    hasMovableEars: true,
  }),
});

const RACE_TO_SPEC = new Map();
const SUBRACE_TO_SPEC = new Map();
for (const spec of Object.values(C7_ENTRY_SPECS)) {
  RACE_TO_SPEC.set(spec.raceKey, spec);
  RACE_TO_SPEC.set(spec.lexiconKey, spec);
  for (const id of spec.raceIds) {
    RACE_TO_SPEC.set(id, spec);
  }
  for (const sub of spec.subraceIds) {
    SUBRACE_TO_SPEC.set(sub, spec);
  }
}

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object') return { ok: false, exists: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, exists: false, value: undefined };
  if ('get' in desc || 'set' in desc) return { ok: false, exists: true, accessor: true, value: undefined };
  return { ok: true, exists: true, value: desc.value };
}

function isPlainObject(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function normalizeStateKey(state) {
  if (typeof state !== 'string') return null;
  const key = state.trim().toLowerCase();
  if (!key) return null;
  if (hasOwn(C7_EMOTION_TO_CANONICAL_STATE, key)) {
    return C7_EMOTION_TO_CANONICAL_STATE[key];
  }
  if (hasOwn(EXPRESSION_STATE_ALIASES, key)) {
    return EXPRESSION_STATE_ALIASES[key];
  }
  return null;
}

function normalizeSlotMask(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!Array.isArray(raw)) return { ok: false, reason: 'invalid_slot_mask' };
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (typeof item !== 'string') return { ok: false, reason: 'invalid_slot_mask' };
    const key = item.trim().toLowerCase();
    if (!VALID_SLOT_NAMES.has(key)) return { ok: false, reason: 'invalid_slot_mask' };
    if (!out.includes(key)) out.push(key);
  }
  return { ok: true, value: out };
}

function normalizeOffset(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isPlainObject(raw)) return { ok: false, reason: 'invalid_offset' };
  const axes = ['x', 'y', 'z'];
  const out = { x: 0, y: 0, z: 0 };
  for (let i = 0; i < axes.length; i += 1) {
    const axis = axes[i];
    const prop = readOwnData(raw, axis);
    if (!prop.ok) return { ok: false, reason: 'invalid_offset' };
    if (!prop.exists || prop.value === undefined) continue;
    if (typeof prop.value !== 'number' || !Number.isFinite(prop.value)) {
      return { ok: false, reason: 'invalid_offset' };
    }
    out[axis] = prop.value;
  }
  return { ok: true, value: out };
}

function normalizeReason(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return 'bind_rejected';
  return raw.trim().toLowerCase();
}

function isObject3DNode(node) {
  return Boolean(
    node &&
      typeof node === 'object' &&
      node.isObject3D === true &&
      typeof node.add === 'function' &&
      typeof node.remove === 'function' &&
      Array.isArray(node.children)
  );
}

function isDescendantOf(node, ancestor) {
  if (!isObject3DNode(node) || !isObject3DNode(ancestor)) return false;
  let cur = node;
  for (let depth = 0; cur && depth <= MAX_ANCESTOR_DEPTH; depth += 1) {
    if (cur === ancestor) return true;
    cur = cur.parent || null;
  }
  return false;
}

function hasForeignFacialLayer(head, ownedRoot) {
  if (!isObject3DNode(head)) return false;
  for (let i = 0; i < head.children.length; i += 1) {
    const child = head.children[i];
    if (!child || child === ownedRoot) continue;
    if (getObjectRenderDomain(child) === RENDER_DOMAINS.FACIAL_EXPRESSION) {
      return true;
    }
  }
  return false;
}

function isPackDisposed(rawPack) {
  if (!rawPack || typeof rawPack !== 'object') return false;
  if (rawPack.disposed === true) return true;
  if (rawPack.loaded && typeof rawPack.loaded === 'object' && rawPack.loaded.disposed === true) return true;
  if (rawPack.descriptor && typeof rawPack.descriptor === 'object' && rawPack.descriptor.disposed === true) return true;
  return false;
}

function readDeclaredPackId(rawPack) {
  if (!rawPack || typeof rawPack !== 'object') return null;
  const holders = [rawPack.descriptor, rawPack.pack, rawPack.default, rawPack];
  for (let i = 0; i < holders.length; i += 1) {
    const holder = holders[i];
    if (!holder || typeof holder !== 'object') continue;
    const prop = readOwnData(holder, 'packId');
    if (!prop.ok) return null;
    if (prop.exists && typeof prop.value === 'string' && prop.value.length > 0) {
      return prop.value;
    }
  }
  return null;
}

function validateMorphologyAgainstSpec(morphology, spec) {
  if (morphology === undefined || morphology === null) return { ok: true };
  if (!isPlainObject(morphology)) {
    return { ok: false, reason: 'invalid_morphology', detail: 'morphology must be a plain object' };
  }
  const pupilProp = readOwnData(morphology, 'pupilShape');
  if (!pupilProp.ok) return { ok: false, reason: 'invalid_morphology', detail: 'accessor on pupilShape' };
  if (pupilProp.exists && pupilProp.value !== undefined) {
    if (typeof pupilProp.value !== 'string') {
      return { ok: false, reason: 'invalid_morphology', detail: 'pupilShape must be a string' };
    }
    const norm = pupilProp.value.trim().toLowerCase();
    if (!hasOwn(PUPIL_SHAPE_TO_C7, norm)) {
      return { ok: false, reason: 'invalid_morphology', detail: `unknown pupilShape "${pupilProp.value}"` };
    }
    if (PUPIL_SHAPE_TO_C7[norm] !== spec.pupilShape) {
      return { ok: false, reason: 'morphology_mismatch', detail: 'pupilShape does not match entry' };
    }
  }

  const boolFields = ['hasSnout', 'hasTusks', 'hasBeard', 'hasMovableEars'];
  for (let i = 0; i < boolFields.length; i += 1) {
    const field = boolFields[i];
    const prop = readOwnData(morphology, field);
    if (!prop.ok) return { ok: false, reason: 'invalid_morphology', detail: `accessor on ${field}` };
    if (!prop.exists || prop.value === undefined) continue;
    if (typeof prop.value !== 'boolean') {
      return { ok: false, reason: 'invalid_morphology', detail: `${field} must be boolean` };
    }
    if (prop.value !== spec[field]) {
      return { ok: false, reason: 'morphology_mismatch', detail: `${field} does not match entry` };
    }
  }
  return { ok: true };
}

function inspectEntryObject(entry, explicitPackId) {
  if (!isPlainObject(entry)) {
    return { ok: false, reason: 'invalid_entry', detail: 'entry must be a plain object' };
  }
  const idProp = readOwnData(entry, 'id');
  const packIdProp = readOwnData(entry, 'packId');
  const categoryProp = readOwnData(entry, 'category');
  const baseClassProp = readOwnData(entry, 'baseClass');
  const metaProp = readOwnData(entry, 'facialExpressionMeta');
  if (!idProp.ok || !packIdProp.ok || !categoryProp.ok || !baseClassProp.ok || !metaProp.ok) {
    return { ok: false, reason: 'invalid_entry_accessor', detail: 'accessor property rejected on entry' };
  }
  const entryId = typeof idProp.value === 'string' ? idProp.value : '';
  if (!entryId) {
    return { ok: false, reason: 'invalid_entry', detail: 'entry.id must be a non-empty string' };
  }
  const entryPackId = packIdProp.exists && packIdProp.value !== undefined ? packIdProp.value : explicitPackId;
  if (entryPackId !== undefined && entryPackId !== null && entryPackId !== '' && entryPackId !== FACE_PACK_ID) {
    return { ok: false, reason: 'pack_id_mismatch', detail: `unexpected packId "${String(entryPackId)}"` };
  }
  const summary = {
    id: entryId,
    category: categoryProp.exists ? categoryProp.value : undefined,
    baseClass: baseClassProp.exists ? baseClassProp.value : undefined,
  };
  const inferredSystem = replacementSystem(typeof entryPackId === 'string' ? entryPackId : '', summary);
  if (inferredSystem && inferredSystem !== 'avatar_expression') {
    return { ok: false, reason: 'non_facial_entry', detail: `entry belongs to "${inferredSystem}"` };
  }
  if (!hasOwn(C7_ENTRY_SPECS, entryId)) {
    return { ok: false, reason: 'entry_not_supported', detail: `unsupported facial entry "${entryId}"` };
  }
  const spec = C7_ENTRY_SPECS[entryId];
  if (!metaProp.exists || !isPlainObject(metaProp.value)) {
    return { ok: false, reason: 'missing_facial_meta', detail: 'entry.facialExpressionMeta is required' };
  }
  const meta = metaProp.value;
  const metaEntryId = readOwnData(meta, 'entryId');
  const metaRaceKey = readOwnData(meta, 'raceKey');
  const metaAnatomy = readOwnData(meta, 'anatomyProfile');
  const metaEmotions = readOwnData(meta, 'emotions');
  if (!metaEntryId.ok || !metaRaceKey.ok || !metaAnatomy.ok || !metaEmotions.ok) {
    return { ok: false, reason: 'invalid_entry_accessor', detail: 'accessor property rejected on facialExpressionMeta' };
  }
  if (metaEntryId.value !== entryId) {
    return { ok: false, reason: 'entry_meta_mismatch', detail: 'facialExpressionMeta.entryId differs from entry.id' };
  }
  if (metaRaceKey.value !== spec.raceKey) {
    return { ok: false, reason: 'entry_race_mismatch', detail: 'facialExpressionMeta.raceKey does not match entry' };
  }
  if (!isPlainObject(metaAnatomy.value)) {
    return { ok: false, reason: 'invalid_anatomy_profile', detail: 'anatomyProfile is required on entry' };
  }
  if (!metaEmotions.exists || !isPlainObject(metaEmotions.value)) {
    return { ok: false, reason: 'incomplete_emotions', detail: 'emotions map is required on entry' };
  }
  const pupilProp = readOwnData(metaAnatomy.value, 'pupilShape');
  if (!pupilProp.ok || pupilProp.value !== spec.pupilShape) {
    return { ok: false, reason: 'morphology_mismatch', detail: 'entry anatomyProfile.pupilShape mismatch' };
  }
  const muzzleProp = readOwnData(metaAnatomy.value, 'muzzleAndJawOffset');
  if (muzzleProp.ok && isPlainObject(muzzleProp.value)) {
    const mf = readOwnData(muzzleProp.value, 'muzzleForwardM');
    if (mf.ok && typeof mf.value === 'number' && Number.isFinite(mf.value) && (mf.value >= 0.03) !== spec.hasSnout) {
      return { ok: false, reason: 'morphology_mismatch', detail: 'entry snout morphology mismatch' };
    }
  }
  return { ok: true, spec, entryId };
}

function resolveRaceSpec(rawRaceId, rawSubraceId) {
  let raceSpec = null;
  let raceNorm = null;
  if (rawRaceId !== undefined && rawRaceId !== null) {
    if (typeof rawRaceId !== 'string' || !rawRaceId.trim()) {
      return { ok: false, reason: 'invalid_race_id', detail: 'raceId must be a non-empty string' };
    }
    raceNorm = rawRaceId.trim().toLowerCase();
    raceSpec = RACE_TO_SPEC.get(raceNorm) || null;
    if (!raceSpec) {
      return { ok: false, reason: 'unmapped_race', detail: `no explicit facial entry for race "${rawRaceId}"` };
    }
  }

  let subSpec = null;
  if (rawSubraceId !== undefined && rawSubraceId !== null) {
    if (typeof rawSubraceId !== 'string' || !rawSubraceId.trim()) {
      return { ok: false, reason: 'invalid_subrace_id', detail: 'subraceId must be a non-empty string' };
    }
    const subNorm = rawSubraceId.trim().toLowerCase();
    subSpec = SUBRACE_TO_SPEC.get(subNorm) || RACE_TO_SPEC.get(subNorm) || null;
    if (!subSpec) {
      return { ok: false, reason: 'unmapped_subrace', detail: `no explicit facial entry for subrace "${rawSubraceId}"` };
    }
  }

  if (raceSpec && subSpec) {
    const compatible =
      subSpec === raceSpec ||
      subSpec.parentRaceIds.includes(raceNorm) ||
      subSpec.parentRaceIds.includes(raceSpec.raceKey);
    if (!compatible) {
      return { ok: false, reason: 'subrace_race_mismatch', detail: 'subraceId does not belong to raceId' };
    }
    return { ok: true, spec: subSpec };
  }
  if (subSpec) return { ok: true, spec: subSpec };
  if (raceSpec) return { ok: true, spec: raceSpec };
  return { ok: true, spec: null };
}

function resolveTarget(config) {
  if (config.packId !== undefined && config.packId !== null && config.packId !== '' && config.packId !== FACE_PACK_ID) {
    return { ok: false, reason: 'pack_id_mismatch', detail: `unexpected packId "${String(config.packId)}"` };
  }

  let entrySpec = null;
  let checkedEntryId = null;
  if (config.entry !== undefined && config.entry !== null) {
    const inspected = inspectEntryObject(config.entry, config.packId);
    if (!inspected.ok) return inspected;
    entrySpec = inspected.spec;
    checkedEntryId = inspected.entryId;
  }

  if (config.entryId !== undefined && config.entryId !== null) {
    if (typeof config.entryId !== 'string' || config.entryId.length === 0) {
      return { ok: false, reason: 'invalid_entry_id', detail: 'entryId must be a non-empty string' };
    }
    if (checkedEntryId && config.entryId !== checkedEntryId) {
      return { ok: false, reason: 'entry_id_mismatch', detail: 'entryId does not match entry.id' };
    }
    if (!hasOwn(C7_ENTRY_SPECS, config.entryId)) {
      return { ok: false, reason: 'entry_not_supported', detail: `unsupported facial entry "${config.entryId}"` };
    }
    entrySpec = C7_ENTRY_SPECS[config.entryId];
    checkedEntryId = config.entryId;
  }

  const raceRes = resolveRaceSpec(config.raceId, config.subraceId);
  if (!raceRes.ok) return raceRes;
  const raceSpec = raceRes.spec;

  if (entrySpec && raceSpec && entrySpec !== raceSpec) {
    return { ok: false, reason: 'entry_race_mismatch', detail: 'entry does not match requested race' };
  }

  let spec = entrySpec || raceSpec;
  const avatar = config.avatar && typeof config.avatar === 'object' ? config.avatar : null;
  let avatarBodyRace = null;
  if (avatar && avatar.bodyProfile && typeof avatar.bodyProfile === 'object') {
    const bpRace = readOwnData(avatar.bodyProfile, 'raceId');
    if (bpRace.ok && typeof bpRace.value === 'string' && bpRace.value.trim()) {
      avatarBodyRace = bpRace.value.trim().toLowerCase();
    }
  }

  if (!spec && avatarBodyRace) {
    const fallbackRaceRes = resolveRaceSpec(avatarBodyRace, null);
    if (!fallbackRaceRes.ok) return fallbackRaceRes;
    spec = fallbackRaceRes.spec;
  }

  if (!spec) {
    return { ok: false, reason: 'missing_target', detail: 'entry, entryId, or raceId is required' };
  }

  if (avatarBodyRace && !spec.avatarBodyRaceIds.includes(avatarBodyRace) && avatarBodyRace !== spec.raceKey) {
    return { ok: false, reason: 'avatar_race_mismatch', detail: `avatar body race "${avatarBodyRace}" mismatches "${spec.raceKey}"` };
  }

  const morphRes = validateMorphologyAgainstSpec(config.morphology, spec);
  if (!morphRes.ok) return morphRes;

  const profile = resolveRaceFacialProfile(spec.profileRaceId, null, { strict: true });
  if (!profile) {
    return { ok: false, reason: 'profile_not_found', detail: `missing facial profile "${spec.profileRaceId}"` };
  }

  return { ok: true, spec, avatarBodyRace };
}

function isPlayablePortraitHead(avatar, head) {
  if (!avatar || typeof avatar !== 'object' || !head) return false;
  if (avatar.bones?.head !== head) return false;
  const frameScale = avatar.frames?.head?.scale;
  if (!Array.isArray(frameScale) || frameScale.length < 3) return false;
  if (!frameScale.every((v) => typeof v === 'number' && Number.isFinite(v) && v > 0)) return false;
  if (!isObject3DNode(avatar.eye) || avatar.eye.parent !== head) return false;
  return true;
}

function computePlacement(rig, config, head) {
  const avatar = config.avatar && typeof config.avatar === 'object' ? config.avatar : null;
  let scale = 1.0;
  let ox = 0.0;
  let oy = 0.0;
  let oz = 0.0;

  if (typeof config.headScale === 'number' && Number.isFinite(config.headScale) && config.headScale > 0) {
    scale = config.headScale;
  } else if (isPlayablePortraitHead(avatar, head)) {
    const [sx, sy, sz] = avatar.frames.head.scale;
    const headFactor = (sx + sy + sz) / 3;
    scale = headFactor * PORTRAIT_HEAD_RATIO;
    const eyeY = Number.isFinite(avatar.eye.position?.y) ? avatar.eye.position.y : 0.16 * headFactor;
    const targetFrontZ = (PORTRAIT_FACE_FRONT_Z_M + PORTRAIT_EYE_CLEARANCE_M) * headFactor;
    oy = eyeY - rig.profile.eyeY * scale;
    oz = targetFrontZ - rig.profile.faceFrontZ * scale;
  } else if (
    avatar?.bodyProfile &&
    typeof avatar.bodyProfile.headScale === 'number' &&
    Number.isFinite(avatar.bodyProfile.headScale) &&
    avatar.bodyProfile.headScale > 0
  ) {
    const stature = avatar.bodyProfile.stature;
    const statureMul =
      typeof stature === 'number' && Number.isFinite(stature) && stature > 0
        ? Math.sqrt(stature / 1.76)
        : 1.0;
    scale = avatar.bodyProfile.headScale * statureMul;
  } else if (typeof config.voxelSize === 'number' && Number.isFinite(config.voxelSize) && config.voxelSize > 0) {
    scale = config.voxelSize / HEROIC_VOXEL_SIZE_M;
  }

  if (config.parsedOffset) {
    ox = config.parsedOffset.x;
    oy = config.parsedOffset.y;
    oz = config.parsedOffset.z;
  }
  return { scale, ox, oy, oz };
}

function tagMountedRig(rig, ownerToken) {
  rig.root.userData.expressionBindingOwner = ownerToken;
  rig.root.userData.boneId = 'head';
  rig.root.traverse((node) => {
    if (!node || typeof node !== 'object') return;
    if (node.isMesh) {
      node.userData.boneId = 'head';
      node.userData.expressionBindingOwner = ownerToken;
      node.castShadow = false;
      node.receiveShadow = false;
      node.raycast = NOOP_RAYCAST;
    }
  });
}

function applyGazeToRig(rig, gaze) {
  if (!rig || rig._disposed || gaze === undefined || gaze === null) return;
  if (Array.isArray(gaze)) {
    rig.setGazeTarget(gaze[0], gaze[1]);
  } else {
    rig.setGazeTarget(gaze);
  }
}

function mergeConfig(prev, next) {
  if (!next || typeof next !== 'object') return { ...prev };
  const merged = { ...prev, ...next };
  const hasNextEntry = hasOwn(next, 'entry') || hasOwn(next, 'entryId');
  const hasNextRace = hasOwn(next, 'raceId') || hasOwn(next, 'subraceId');
  if (hasNextEntry && !hasNextRace) {
    merged.raceId = undefined;
    merged.subraceId = undefined;
  } else if (hasNextRace && !hasNextEntry) {
    merged.entry = undefined;
    merged.entryId = undefined;
    if (hasOwn(next, 'raceId') && !hasOwn(next, 'subraceId')) {
      merged.subraceId = undefined;
    }
  }
  if (hasOwn(next, 'avatar') && !hasOwn(next, 'head')) {
    merged.head = undefined;
  }
  return merged;
}

/**
 * Creates a lazy, generation-guarded facial expression binding backed by
 * `RouteCPackAdapter` and `FacialExpressionRig`.
 *
 * @param {object} [options]
 * @returns {{
 *   prepare: (nextOptions?: object) => Promise<Readonly<object>>,
 *   setExpression: (state: string, intensity?: number, exprOptions?: object) => Readonly<object>,
 *   update: (dt?: number, frameOptions?: object) => void,
 *   dispose: () => void,
 *   getState: () => Readonly<object>,
 * }}
 */
export function createExpressionBinding(options = {}) {
  const ownerToken = Symbol('ExpressionBinding');
  let config = options && typeof options === 'object' ? { ...options } : {};
  let disposed = false;
  let generation = 0;
  let status = 'idle'; // 'idle' | 'loading' | 'ready' | 'rejected' | 'disposed'
  let inFlightPromise = null;
  let lastResult = null;
  let lastReason = null;
  let lastDetail = null;

  let activeRig = null;
  let activeHead = null;
  let activeAvatarRoot = null;
  let activeSpec = null;
  let activeTargetKey = null;
  let appliedHeadScale = 1.0;

  let ownedAdapter = null;
  let ownedAdapterLoader = null;
  let listenedAvatarRoot = null;

  const initState = normalizeStateKey(config.initialExpression ?? EXPRESSION_STATES.NEUTRAL) || EXPRESSION_STATES.NEUTRAL;
  const initIntensity =
    typeof config.initialIntensity === 'number' && Number.isFinite(config.initialIntensity)
      ? Math.max(0, Math.min(1, config.initialIntensity))
      : 1.0;
  const desired = {
    state: initState,
    intensity: initIntensity,
    immediate: config.immediate === true,
  };
  const initMask = normalizeSlotMask(config.slotMask !== undefined ? config.slotMask : config.expressionSlotMask);
  let desiredSlotMask = initMask.ok ? initMask.value : null;
  let desiredVisible = config.visible !== false;
  let desiredFirstPerson = config.firstPerson === true;
  let desiredOccluded = config.occluded === true;
  let desiredPreserveOriginalEyes = config.preserveOriginalEyes === true;
  let desiredGaze = config.gazeTarget ?? null;
  let pendingBlink = false;

  const frameUpdateOpts = { cameraDistanceM: undefined, cameraPos: undefined };

  const onAvatarDispose = () => {
    dispose();
  };

  function syncAvatarListener(nextRoot) {
    const targetRoot = isObject3DNode(nextRoot) && typeof nextRoot.addEventListener === 'function' ? nextRoot : null;
    if (listenedAvatarRoot === targetRoot) return;
    if (listenedAvatarRoot && typeof listenedAvatarRoot.removeEventListener === 'function') {
      listenedAvatarRoot.removeEventListener('avatar-dispose', onAvatarDispose);
    }
    listenedAvatarRoot = targetRoot;
    if (listenedAvatarRoot) {
      listenedAvatarRoot.addEventListener('avatar-dispose', onAvatarDispose);
    }
  }

  function notifyAvatarOutfit(avatarRoot) {
    if (avatarRoot && typeof avatarRoot.dispatchEvent === 'function') {
      avatarRoot.dispatchEvent({ type: 'avatar-outfit' });
    }
  }

  function shouldBeVisible() {
    return desiredVisible && !desiredFirstPerson && !desiredOccluded;
  }

  function clearActiveRig(notify = true) {
    if (!activeRig) {
      activeHead = null;
      activeAvatarRoot = null;
      activeSpec = null;
      activeTargetKey = null;
      return;
    }
    const prevRig = activeRig;
    const prevAvatarRoot = activeAvatarRoot;
    activeRig = null;
    activeHead = null;
    activeAvatarRoot = null;
    activeSpec = null;
    activeTargetKey = null;
    prevRig.dispose();
    if (notify) {
      notifyAvatarOutfit(prevAvatarRoot);
    }
  }

  function recordRefusal(gen, reason, detail = null, clearIfTargetKey = undefined) {
    if (clearIfTargetKey !== undefined && activeRig && activeTargetKey !== clearIfTargetKey) {
      clearActiveRig(true);
    }
    status = 'rejected';
    lastReason = reason;
    lastDetail = detail;
    const res = Object.freeze({
      ok: false,
      applied: false,
      stale: false,
      generation: gen,
      reason,
      detail,
    });
    lastResult = res;
    return res;
  }

  function resolveHeadNode(cfg) {
    const avatar = cfg.avatar && typeof cfg.avatar === 'object' ? cfg.avatar : null;
    const rawHead = cfg.head !== undefined ? cfg.head : avatar?.bones?.head;
    if (rawHead === undefined || rawHead === null) {
      return { ok: false, reason: 'missing_head', detail: 'head Object3D is required' };
    }
    if (!isObject3DNode(rawHead)) {
      return { ok: false, reason: 'invalid_head', detail: 'head must be a valid Object3D' };
    }
    const avatarRoot = avatar?.root && typeof avatar.root === 'object' ? avatar.root : null;
    if (avatarRoot && isObject3DNode(avatarRoot) && !isDescendantOf(rawHead, avatarRoot)) {
      return { ok: false, reason: 'detached_head', detail: 'head is not a descendant of avatar.root' };
    }
    return { ok: true, head: rawHead, avatarRoot };
  }

  function ensureAdapter(cfg) {
    if (cfg.adapter !== undefined && cfg.adapter !== null) {
      if (typeof cfg.adapter !== 'object' || typeof cfg.adapter.loadAndApplyRaceFacialExpressions !== 'function') {
        return { ok: false, reason: 'invalid_adapter', detail: 'adapter must implement loadAndApplyRaceFacialExpressions' };
      }
      if (cfg.adapter.disposed === true) {
        return { ok: false, reason: 'adapter_disposed', detail: 'borrowed adapter is disposed' };
      }
      return { ok: true, adapter: cfg.adapter };
    }

    const loader = cfg.packLoader !== undefined && cfg.packLoader !== null ? cfg.packLoader : null;
    if (ownedAdapter && (ownedAdapter.disposed || ownedAdapterLoader !== loader)) {
      ownedAdapter.dispose();
      ownedAdapter = null;
      ownedAdapterLoader = null;
    }
    if (!ownedAdapter) {
      ownedAdapter = createRouteCPackAdapter(
        loader ? { packLoader: loader } : { packLoaderOptions: cfg.packLoaderOptions || null }
      );
      ownedAdapterLoader = loader;
    }
    return { ok: true, adapter: ownedAdapter };
  }

  function resolveBorrowedPack(cfg) {
    if (cfg.pack !== undefined && cfg.pack !== null) {
      if (typeof cfg.pack !== 'object') {
        return { ok: false, reason: 'invalid_pack', detail: 'pack must be an object' };
      }
      if (isPackDisposed(cfg.pack)) {
        return { ok: false, reason: 'pack_disposed', detail: 'borrowed pack is disposed' };
      }
      const declaredId = readDeclaredPackId(cfg.pack);
      if (declaredId !== FACE_PACK_ID) {
        return { ok: false, reason: 'pack_id_mismatch', detail: `expected "${FACE_PACK_ID}"` };
      }
      return { ok: true, pack: cfg.pack };
    }

    if (cfg.packLoader !== undefined && cfg.packLoader !== null) {
      if (typeof cfg.packLoader !== 'object' || typeof cfg.packLoader.loadPack !== 'function') {
        return { ok: false, reason: 'invalid_pack_loader', detail: 'packLoader must implement loadPack' };
      }
      if (cfg.packLoader.disposed === true) {
        return { ok: false, reason: 'pack_loader_disposed', detail: 'borrowed packLoader is disposed' };
      }
      if (typeof cfg.packLoader.getLoaded === 'function') {
        const loaded = cfg.packLoader.getLoaded(FACE_PACK_ID);
        if (loaded) {
          if (isPackDisposed(loaded)) {
            return { ok: false, reason: 'pack_disposed', detail: 'loaded pack in packLoader is disposed' };
          }
          const declaredId = readDeclaredPackId(loaded);
          if (declaredId !== FACE_PACK_ID) {
            return { ok: false, reason: 'pack_id_mismatch', detail: `expected "${FACE_PACK_ID}"` };
          }
          return { ok: true, pack: loaded };
        }
      }
    }

    return { ok: true, pack: undefined };
  }

  function validateNumericOptions(cfg) {
    if (cfg.headScale !== undefined && cfg.headScale !== null) {
      if (typeof cfg.headScale !== 'number' || !Number.isFinite(cfg.headScale) || cfg.headScale <= 0) {
        return { ok: false, reason: 'invalid_head_scale', detail: 'headScale must be a positive finite number' };
      }
    }
    if (cfg.voxelSize !== undefined && cfg.voxelSize !== null) {
      if (typeof cfg.voxelSize !== 'number' || !Number.isFinite(cfg.voxelSize) || cfg.voxelSize <= 0) {
        return { ok: false, reason: 'invalid_voxel_size', detail: 'voxelSize must be a positive finite number' };
      }
    }
    const offRes = normalizeOffset(cfg.offset);
    if (!offRes.ok) {
      return { ok: false, reason: offRes.reason, detail: 'offset coordinates must be finite numbers' };
    }
    const maskRaw = cfg.slotMask !== undefined ? cfg.slotMask : cfg.expressionSlotMask;
    const maskRes = normalizeSlotMask(maskRaw);
    if (!maskRes.ok) {
      return { ok: false, reason: maskRes.reason, detail: 'slotMask must contain brow, eyelid, or mouth' };
    }
    return { ok: true, parsedOffset: offRes.value, parsedMask: maskRes.value };
  }

  function applyPlacementToActive() {
    if (!activeRig || !activeHead) return;
    const placement = computePlacement(activeRig, config, activeHead);
    activeRig.root.scale.setScalar(placement.scale);
    activeRig.root.position.set(placement.ox, placement.oy, placement.oz);
    appliedHeadScale = placement.scale;
  }

  function prepare(nextOptions) {
    if (disposed) {
      return Promise.resolve(
        Object.freeze({ ok: false, applied: false, stale: true, generation, reason: 'disposed' })
      );
    }

    const hasNext = nextOptions !== undefined;
    if (!hasNext) {
      if (status === 'loading' && inFlightPromise) return inFlightPromise;
      if (status === 'ready' && lastResult && activeRig && !activeRig._disposed) {
        return Promise.resolve(lastResult);
      }
    } else if (nextOptions !== null && typeof nextOptions === 'object') {
      config = mergeConfig(config, nextOptions);
      if (hasOwn(nextOptions, 'visible') && nextOptions.visible !== undefined) {
        desiredVisible = nextOptions.visible !== false;
      }
      if (hasOwn(nextOptions, 'firstPerson') && nextOptions.firstPerson !== undefined) {
        desiredFirstPerson = nextOptions.firstPerson === true;
      }
      if (hasOwn(nextOptions, 'occluded') && nextOptions.occluded !== undefined) {
        desiredOccluded = nextOptions.occluded === true;
      }
      if (hasOwn(nextOptions, 'preserveOriginalEyes') && nextOptions.preserveOriginalEyes !== undefined) {
        desiredPreserveOriginalEyes = nextOptions.preserveOriginalEyes === true;
      }
      if (hasOwn(nextOptions, 'slotMask') || hasOwn(nextOptions, 'expressionSlotMask')) {
        const rawMask = hasOwn(nextOptions, 'slotMask') ? nextOptions.slotMask : nextOptions.expressionSlotMask;
        const m = normalizeSlotMask(rawMask);
        if (m.ok) desiredSlotMask = m.value;
      }
      if (hasOwn(nextOptions, 'gazeTarget')) {
        desiredGaze = nextOptions.gazeTarget ?? null;
      }
    } else if (nextOptions !== null) {
      generation += 1;
      return Promise.resolve(recordRefusal(generation, 'invalid_options', 'prepare options must be an object'));
    }

    generation += 1;
    const gen = generation;
    const cfg = { ...config };

    const headRes = resolveHeadNode(cfg);
    if (!headRes.ok) {
      if (activeRig) clearActiveRig(true);
      syncAvatarListener(null);
      return Promise.resolve(recordRefusal(gen, headRes.reason, headRes.detail));
    }
    const { head, avatarRoot } = headRes;
    syncAvatarListener(avatarRoot);

    const numRes = validateNumericOptions(cfg);
    if (!numRes.ok) {
      return Promise.resolve(recordRefusal(gen, numRes.reason, numRes.detail));
    }
    cfg.parsedOffset = numRes.parsedOffset;
    config.parsedOffset = numRes.parsedOffset;

    const targetRes = resolveTarget(cfg);
    if (!targetRes.ok) {
      return Promise.resolve(recordRefusal(gen, targetRes.reason, targetRes.detail, null));
    }
    const { spec } = targetRes;
    const targetKey = `${spec.entryId}|${head.uuid || ''}`;

    if (hasForeignFacialLayer(head, activeRig?.root || null)) {
      return Promise.resolve(recordRefusal(gen, 'head_already_bound', 'head already owns another facial expression layer'));
    }

    const packRes = resolveBorrowedPack(cfg);
    if (!packRes.ok) {
      return Promise.resolve(recordRefusal(gen, packRes.reason, packRes.detail, targetKey));
    }

    const adapterRes = ensureAdapter(cfg);
    if (!adapterRes.ok) {
      return Promise.resolve(recordRefusal(gen, adapterRes.reason, adapterRes.detail, targetKey));
    }
    const { adapter } = adapterRes;

    let candidateRig;
    try {
      candidateRig = createFacialExpressionRig({
        raceId: spec.profileRaceId,
        strict: true,
        allowFallback: false,
        irisHex: cfg.irisHex,
        scleraHex: cfg.scleraHex,
        skinHex: cfg.skinHex,
        eyelidHex: cfg.eyelidHex,
        hairHex: cfg.hairHex,
        browHex: cfg.browHex,
        lipHex: cfg.lipHex,
        seed: cfg.seed,
        lodHideDistanceM: cfg.lodHideDistanceM,
        midLodDistanceM: cfg.midLodDistanceM,
        nearLodDistanceM: cfg.nearLodDistanceM,
        blendRate: cfg.blendRate,
        preserveOriginalEyes: desiredPreserveOriginalEyes,
        expressionSlotMask: desiredSlotMask,
      });
    } catch (err) {
      return Promise.resolve(
        recordRefusal(gen, 'rig_creation_failed', err?.message || 'failed to create facial rig', targetKey)
      );
    }

    status = 'loading';
    lastReason = null;
    lastDetail = null;

    const run = (async () => {
      try {
        const applyRes = await adapter.loadAndApplyRaceFacialExpressions(candidateRig, spec.raceKey, {
          strict: true,
          allowFallback: false,
          pack: packRes.pack,
          entryId: spec.entryId,
          expectedRaceKey: spec.raceKey,
          expectedPupilShape: spec.pupilShape,
          expectedHasSnout: spec.hasSnout,
          expectedHasTusks: spec.hasTusks,
          expectedHasBeard: spec.hasBeard,
          expectedHasMovableEars: spec.hasMovableEars,
          irisPresetIndex: cfg.irisPresetIndex,
          irisHex: cfg.irisHex,
          scleraHex: cfg.scleraHex,
          preserveColors: cfg.preserveColors === true,
          emotion: desired.state,
          intensity: desired.intensity,
          immediate: desired.immediate,
        });

        if (disposed || gen !== generation) {
          candidateRig.dispose();
          return Object.freeze({
            ok: false,
            applied: false,
            stale: true,
            generation: gen,
            reason: disposed ? 'disposed' : 'stale_generation',
          });
        }

        if (!applyRes || applyRes.applied !== true || applyRes.fallbackUsed === true) {
          candidateRig.dispose();
          const reason = applyRes?.fallbackUsed === true ? 'fallback_rejected' : normalizeReason(applyRes?.reason);
          return recordRefusal(gen, reason, applyRes?.detail || null, targetKey);
        }

        if (applyRes.entryId !== spec.entryId || applyRes.resolvedRaceKey !== spec.raceKey) {
          candidateRig.dispose();
          return recordRefusal(gen, 'entry_race_mismatch', 'applied metadata diverged from target', targetKey);
        }

        if (packRes.pack && isPackDisposed(packRes.pack)) {
          candidateRig.dispose();
          return recordRefusal(gen, 'pack_disposed', 'borrowed pack disposed during load', targetKey);
        }

        if (avatarRoot && isObject3DNode(avatarRoot) && !isDescendantOf(head, avatarRoot)) {
          candidateRig.dispose();
          return recordRefusal(gen, 'detached_head', 'head detached during load', targetKey);
        }

        if (hasForeignFacialLayer(head, activeRig?.root || null)) {
          candidateRig.dispose();
          return recordRefusal(gen, 'head_already_bound', 'head acquired another facial layer during load', targetKey);
        }

        const prevAvatarRoot = activeAvatarRoot;
        clearActiveRig(false);

        tagMountedRig(candidateRig, ownerToken);
        candidateRig.setPreserveOriginalEyes(desiredPreserveOriginalEyes);
        candidateRig.setExpressionSlotMask(desiredSlotMask);
        candidateRig.attachToHead(head);

        activeRig = candidateRig;
        activeHead = head;
        activeAvatarRoot = avatarRoot;
        activeSpec = spec;
        activeTargetKey = targetKey;
        config.parsedOffset = cfg.parsedOffset;

        applyPlacementToActive();
        activeRig.setExpression(desired.state, desired.intensity, { immediate: desired.immediate });
        applyGazeToRig(activeRig, desiredGaze);
        if (pendingBlink) {
          pendingBlink = false;
          activeRig.triggerBlink();
        }
        activeRig.root.visible = shouldBeVisible();

        if (prevAvatarRoot && prevAvatarRoot !== avatarRoot) {
          notifyAvatarOutfit(prevAvatarRoot);
        }
        notifyAvatarOutfit(avatarRoot);

        status = 'ready';
        lastReason = null;
        lastDetail = null;
        const okRes = Object.freeze({
          ok: true,
          applied: true,
          stale: false,
          generation: gen,
          packId: FACE_PACK_ID,
          entryId: spec.entryId,
          raceKey: spec.raceKey,
          profileRaceId: spec.profileRaceId,
          playableRaceId: spec.playableRaceId,
          headScale: appliedHeadScale,
          pupilShape: applyRes.pupilShape,
        });
        lastResult = okRes;
        return okRes;
      } catch (err) {
        candidateRig.dispose();
        if (disposed || gen !== generation) {
          return Object.freeze({
            ok: false,
            applied: false,
            stale: true,
            generation: gen,
            reason: disposed ? 'disposed' : 'stale_generation',
          });
        }
        return recordRefusal(gen, 'load_failed', err?.message || 'failed to load facial expression pack', targetKey);
      } finally {
        if (inFlightPromise === run) {
          inFlightPromise = null;
        }
      }
    })();

    inFlightPromise = run;
    return run;
  }

  function setExpression(state, intensity = 1.0, exprOptions = {}) {
    if (disposed) {
      return Object.freeze({ ok: false, reason: 'disposed' });
    }
    const canonical = normalizeStateKey(state);
    if (!canonical) {
      return Object.freeze({ ok: false, reason: 'invalid_expression_state', state });
    }
    if (typeof intensity !== 'number' || !Number.isFinite(intensity)) {
      return Object.freeze({ ok: false, reason: 'invalid_intensity' });
    }
    const clampedIntensity = Math.max(0, Math.min(1, intensity));
    const opts = exprOptions && typeof exprOptions === 'object' ? exprOptions : {};

    if (opts.slotMask !== undefined || opts.expressionSlotMask !== undefined) {
      const m = normalizeSlotMask(opts.slotMask !== undefined ? opts.slotMask : opts.expressionSlotMask);
      if (!m.ok) return Object.freeze({ ok: false, reason: m.reason });
      desiredSlotMask = m.value;
      if (activeRig && !activeRig._disposed) {
        activeRig.setExpressionSlotMask(desiredSlotMask);
      }
    }

    if (opts.gazeTarget !== undefined) {
      desiredGaze = opts.gazeTarget ?? null;
      applyGazeToRig(activeRig, desiredGaze);
    }

    desired.state = canonical;
    desired.intensity = clampedIntensity;
    desired.immediate = opts.immediate === true;

    if (opts.triggerBlink === true) {
      if (activeRig && !activeRig._disposed) {
        activeRig.triggerBlink();
      } else {
        pendingBlink = true;
      }
    }

    if (activeRig && !activeRig._disposed) {
      activeRig.setExpression(canonical, clampedIntensity, { immediate: desired.immediate });
      if (!shouldBeVisible()) {
        activeRig.root.visible = false;
      }
    } else if (status === 'idle' && config.autoPrepare !== false) {
      prepare();
    }

    return Object.freeze({
      ok: true,
      expression: canonical,
      intensity: clampedIntensity,
      ready: status === 'ready' && Boolean(activeRig && !activeRig._disposed),
      status,
    });
  }

  function update(dt = 0, frameOptions = {}) {
    if (disposed) return;
    const opts = frameOptions && typeof frameOptions === 'object' ? frameOptions : null;

    if (opts) {
      if (opts.visible !== undefined) desiredVisible = opts.visible !== false;
      if (opts.firstPerson !== undefined) desiredFirstPerson = opts.firstPerson === true;
      if (opts.occluded !== undefined) desiredOccluded = opts.occluded === true;
      if (opts.preserveOriginalEyes !== undefined) {
        const nextPreserve = opts.preserveOriginalEyes === true;
        desiredPreserveOriginalEyes = nextPreserve;
        if (activeRig && !activeRig._disposed) {
          activeRig.setPreserveOriginalEyes(nextPreserve);
        }
      }
      if (opts.slotMask !== undefined || opts.expressionSlotMask !== undefined) {
        const m = normalizeSlotMask(opts.slotMask !== undefined ? opts.slotMask : opts.expressionSlotMask);
        if (m.ok) {
          desiredSlotMask = m.value;
          if (activeRig && !activeRig._disposed) {
            activeRig.setExpressionSlotMask(desiredSlotMask);
          }
        }
      }
      if (opts.gazeTarget !== undefined) {
        desiredGaze = opts.gazeTarget ?? null;
        applyGazeToRig(activeRig, desiredGaze);
      }
      if (opts.headScale !== undefined) {
        if (typeof opts.headScale === 'number' && Number.isFinite(opts.headScale) && opts.headScale > 0) {
          config.headScale = opts.headScale;
          applyPlacementToActive();
        }
      }
      if (opts.triggerBlink === true) {
        if (activeRig && !activeRig._disposed) {
          activeRig.triggerBlink();
        } else {
          pendingBlink = true;
        }
      }
    }

    if (status === 'idle' && config.autoPrepare !== false && shouldBeVisible()) {
      prepare();
    }

    if (!activeRig) return;
    if (activeRig._disposed) {
      activeRig = null;
      activeHead = null;
      activeAvatarRoot = null;
      activeSpec = null;
      activeTargetKey = null;
      status = 'rejected';
      lastReason = 'rig_disposed';
      return;
    }
    if (activeRig.root.parent !== activeHead) {
      return;
    }

    if (!shouldBeVisible()) {
      activeRig.root.visible = false;
      return;
    }

    const safeDt = typeof dt === 'number' && Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    frameUpdateOpts.cameraDistanceM =
      opts && typeof opts.cameraDistanceM === 'number' && Number.isFinite(opts.cameraDistanceM)
        ? opts.cameraDistanceM
        : undefined;
    frameUpdateOpts.cameraPos = opts && opts.cameraPos && typeof opts.cameraPos === 'object' ? opts.cameraPos : undefined;
    activeRig.update(safeDt, frameUpdateOpts);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    generation += 1;
    inFlightPromise = null;
    syncAvatarListener(null);
    clearActiveRig(true);
    if (ownedAdapter) {
      ownedAdapter.dispose();
      ownedAdapter = null;
      ownedAdapterLoader = null;
    }
    config = {};
    status = 'disposed';
    lastReason = 'disposed';
    lastDetail = null;
  }

  function getState() {
    let previewSpec = activeSpec;
    if (!previewSpec && !disposed) {
      const resolved = resolveTarget(config);
      if (resolved.ok) previewSpec = resolved.spec;
    }
    return Object.freeze({
      status,
      ready: status === 'ready' && Boolean(activeRig && !activeRig._disposed),
      generation,
      disposed,
      entryId: previewSpec?.entryId ?? null,
      raceKey: previewSpec?.raceKey ?? null,
      profileRaceId: previewSpec?.profileRaceId ?? null,
      playableRaceId: previewSpec?.playableRaceId ?? null,
      expression: desired.state,
      intensity: desired.intensity,
      visible: desiredVisible,
      firstPerson: desiredFirstPerson,
      occluded: desiredOccluded,
      preserveOriginalEyes: desiredPreserveOriginalEyes,
      slotMask: desiredSlotMask ? Object.freeze([...desiredSlotMask]) : null,
      headScale: appliedHeadScale,
      reason: lastReason,
      detail: lastDetail,
      ownsAdapter: Boolean(ownedAdapter),
      hasBorrowedPack: Boolean(config.pack),
      hasBorrowedAdapter: Boolean(config.adapter),
      hasBorrowedPackLoader: Boolean(config.packLoader),
    });
  }

  return {
    prepare,
    setExpression,
    update,
    dispose,
    getState,
  };
}
