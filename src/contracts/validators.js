/**
 * @file src/contracts/validators.js
 * Zero-dependency isomorphic ESM runtime validators for Chronicles of the Cinder Crown
 * frozen shared contracts (contractVersion = 1).
 *
 * Safe to import in both Node.js test harnesses and browser/Vite builds.
 */

export const CONTRACT_VERSION = 1;

export const CONTRACT_COMPATIBLE_RANGE = Object.freeze({
  min: 1,
  max: 1,
});

export const CANONICAL_UNITS = Object.freeze({
  length: 'meter',
  time: 'second',
  angle: 'radian',
  currency: 'gp',
  currencyMinorUnit: 'cp',
  currencyMinorPerMajor: 100,
});

export const CANONICAL_COORDINATES = Object.freeze({
  handedness: 'right-handed',
  up: '+Y',
  characterForward: '+Z',
  actorOrigin: 'feet',
  assetPivotOrigin: 'feet_bottom_center',
  pivotY: 0,
  floorIndexing: 'explicit_integer_floor_id',
});

export const CANONICAL_STATE_OWNERSHIP = Object.freeze({
  money: 'EconomyLedger',
  inventory: 'InventoryService',
  combat: 'CombatService',
  movement: 'CharacterMotor',
  time: 'WorldClock',
  relationships: 'RelationshipService',
  quests: 'QuestService',
  equipment: 'EquipmentService',
  save: 'SaveSlotManager',
  modalUi: 'ModalManager',
  multiplayer: 'MultiplayerRuntime',
  lifecycle: 'GameLifecycle',
});

export const ASSET_BUDGETS = Object.freeze({
  flora: Object.freeze({ maxPrimitives: 48, maxVertices: 2400, maxDrawCalls: 1 }),
  prop: Object.freeze({ maxPrimitives: 64, maxVertices: 3200, maxDrawCalls: 2 }),
  furnishing: Object.freeze({ maxPrimitives: 96, maxVertices: 4800, maxDrawCalls: 2 }),
  garment: Object.freeze({ maxPrimitives: 84, maxVertices: 4200, maxDrawCalls: 2 }),
  weapon_tool: Object.freeze({ maxPrimitives: 64, maxVertices: 3000, maxDrawCalls: 2 }),
  dish_tableware: Object.freeze({ maxPrimitives: 48, maxVertices: 2400, maxDrawCalls: 1 }),
  relic: Object.freeze({ maxPrimitives: 72, maxVertices: 3600, maxDrawCalls: 2 }),
  creature: Object.freeze({ maxPrimitives: 160, maxVertices: 8000, maxDrawCalls: 4 }),
  fauna: Object.freeze({ maxPrimitives: 120, maxVertices: 6000, maxDrawCalls: 3 }),
  pet: Object.freeze({ maxPrimitives: 110, maxVertices: 5400, maxDrawCalls: 2 }),
  building: Object.freeze({ maxPrimitives: 320, maxVertices: 24000, maxDrawCalls: 6 }),
  complex: Object.freeze({ maxPrimitives: 640, maxVertices: 48000, maxDrawCalls: 12 }),
  vessel: Object.freeze({ maxPrimitives: 280, maxVertices: 20000, maxDrawCalls: 6 }),
  biome_wonder: Object.freeze({ maxPrimitives: 240, maxVertices: 18000, maxDrawCalls: 4 }),
  weather_curtain: Object.freeze({ maxPrimitives: 32, maxVertices: 1600, maxDrawCalls: 2 }),
  narrative: Object.freeze({ maxPrimitives: 0, maxVertices: 0, maxDrawCalls: 0 }),
});

export const FORBIDDEN_SMOOTH_PRIMITIVES = Object.freeze([
  'SphereGeometry',
  'CylinderGeometry',
  'ConeGeometry',
  'TorusGeometry',
  'TorusKnotGeometry',
  'IcosahedronGeometry',
  'DodecahedronGeometry',
  'OctahedronGeometry',
  'TetrahedronGeometry',
  'CapsuleGeometry',
  'LatheGeometry',
  'TubeGeometry',
  'RingGeometry',
  'CircleGeometry',
]);

export const ASSET_PACK_DOMAINS = Object.freeze([
  'biomes',
  'flora',
  'subterranean',
  'buildings_rural',
  'buildings_civic',
  'labyrinth_structures',
  'furnishings',
  'premises',
  'settlement_layouts',
  'weather_curtains',
  'races_classes',
  'monsters',
  'fauna',
  'pets',
  'wardrobe',
  'weapons_tools',
  'culinary_tableware',
  'relics_artifacts',
  'maritime',
  'quests_factions',
  'cultures',
]);

export const POLYMORPHIC_BASE_CLASSES = Object.freeze([
  'RaceAndSubraceBase',
  'ClassAndSubclassBase',
  'BiomeAndLandformBase',
  'ArchitecturalComplexBase',
  'ArticulatedCreatureSculptBase',
  'FactionTerritoryBase',
  'QuestChainGraphBase',
  'PolityNationArchetype',
  'SettlementLayoutPlannerBase',
  'ArchitecturalBuildingBase',
  'IsekaiMonsterEcologyArchetypeBase',
  'SubterraneanStratumBiomeBase',
  'LabyrinthInhabitedStructureBase',
  'MonsterCulinaryIngredientAndDishBase',
  'IsekaiRelicAndGuildArtifactBase',
  'InterconnectedSagaThreadNodeBase',
  'VolumetricWeatherCurtainProfileBase',
  'ArchitecturalMassingAndDecayBase',
  'NaturalFaunaSizeTierArchetypeBase',
  'TameablePetArchetypeBase',
  'LeasablePremisesArchetypeBase',
  'PlaceableInteriorFurnishingBase',
  'HiredNpcStaffContractBase',
  'SeafaringVesselArchetypeBase',
  'OffshoreIslandAndSeaEncounterBase',
  'SubterraneanSparseEnclaveBase',
]);

export const FASHION_SLOTS = Object.freeze([
  'headwear_hat',
  'face_accessory',
  'upper_outfit',
  'lower_outfit',
  'footwear_shoes',
  'cloak_backpiece',
  'waist_ornament',
]);

export const FURNISHING_SLOT_TYPES = Object.freeze([
  'counter',
  'display_shelf',
  'workbench_anvil',
  'cooking_hearth',
  'bed_rest',
  'storage_chest',
  'dining_table',
  'lighting',
  'pet_bed',
  'decor',
]);

export const INTERACTIVE_FURNISHING_SLOTS = Object.freeze([
  'counter',
  'workbench_anvil',
  'cooking_hearth',
  'bed_rest',
  'storage_chest',
  'dining_table',
]);

export const BODY_REGIONS = Object.freeze([
  'CHEST',
  'BACK',
  'ABDOMEN',
  'PELVIS',
  'UPPER_ARM_L',
  'UPPER_ARM_R',
  'FOREARM_L',
  'FOREARM_R',
  'THIGH_L',
  'THIGH_R',
  'SHIN_L',
  'SHIN_R',
  'NECK',
  'HAND_L',
  'HAND_R',
  'FOOT_L',
  'FOOT_R',
]);

export const CANONICAL_SAVE_SCHEMA_VERSION = 20;
export const SUPPORTED_SAVE_ENVELOPE_VERSIONS = Object.freeze([19, 20]);

export const V19_DOMAIN_KEYS = Object.freeze([
  'characterFaceMorphAndOrigin',
  'wardrobeFashionAndDyes',
  'leasedPremisesAndStaff',
  'companionPetsState',
  'maritimeSeafaringState',
  'hiddenNpcAffinityCipherBlob',
  'productionAndEcologyState',
  'multiplayerSessionPrefs',
]);

export const SAVE_SYSTEM_KEYS = Object.freeze([
  'combat',
  'quests',
  'inventory',
  'wardrobe',
  'maritime',
  'leasedPremises',
  'economy',
  'companions',
]);

export const ABILITY_KEYS = Object.freeze(['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']);
export const BODY_BUILD_IDS = Object.freeze(['slender', 'balanced', 'broad']);
export const WORLD_SESSION_STATES = Object.freeze([
  'INITIALIZING',
  'ACTIVE',
  'FROZEN',
  'DISPOSING',
  'DISPOSED',
]);
export const CONNECTION_STATES = Object.freeze([
  'DISCONNECTED',
  'CONNECTING',
  'HANDSHAKING',
  'SYNCING',
  'CONNECTED',
  'RECONNECTING',
  'FAILED',
]);
export const VOXEL_GEOMETRY_MODES = Object.freeze([
  'greedy_micro_voxel',
  'instanced_micro_voxel',
  'procedural_data_only',
]);

const EMOJI_PATTERN = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT_PATTERN = /\s\u00b7|\u00b7\s/;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9_.:-]{1,95}$/;
const SLOT_ID_PATTERN = /^[a-z0-9][a-z0-9_/-]{0,63}$/;
const CHECKSUM_PATTERN = /^[a-f0-9]{8,64}$/i;
const SHA256_HEX_PATTERN = /^[a-f0-9]{64}$/;
const FORBIDDEN_SMOOTH_REGEX = new RegExp(
  `\\b(?:${FORBIDDEN_SMOOTH_PRIMITIVES.join('|')})\\b`
);
const FORBIDDEN_SMOOTH_TOKENS = Object.freeze([
  'sphere',
  'cylinder',
  'cone',
  'torus',
  'torusknot',
  'icosahedron',
  'dodecahedron',
  'octahedron',
  'tetrahedron',
  'capsule',
  'lathe',
  'tube',
  'ring',
  'circle',
]);
const FORBIDDEN_MONEY_ALIASES = Object.freeze(['gold', 'balance', 'money']);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isNonNegativeInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isPositiveInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

function pushError(errors, path, code, message) {
  errors.push({ path, code, message });
}

function makeResult(errors) {
  return {
    ok: errors.length === 0,
    errors,
  };
}

function checkVec3(value, path, errors) {
  if (!isPlainObject(value)) {
    pushError(errors, path, 'INVALID_VEC3', 'Expected an object with finite numeric x, y, z');
    return false;
  }
  let valid = true;
  for (const axis of ['x', 'y', 'z']) {
    if (!isFiniteNumber(value[axis])) {
      pushError(errors, `${path}.${axis}`, 'INVALID_NUMBER', `Expected finite number for ${axis}`);
      valid = false;
    }
  }
  return valid;
}

function checkAabbBounds(bounds, path, errors) {
  if (!isPlainObject(bounds)) {
    pushError(errors, path, 'INVALID_BOUNDS', 'Expected AabbBounds object with min and max');
    return false;
  }
  const minOk = checkVec3(bounds.min, `${path}.min`, errors);
  const maxOk = checkVec3(bounds.max, `${path}.max`, errors);
  if (!minOk || !maxOk) return false;
  let valid = true;
  for (const axis of ['x', 'y', 'z']) {
    if (bounds.min[axis] > bounds.max[axis]) {
      pushError(
        errors,
        `${path}.${axis}`,
        'INVERTED_BOUNDS',
        `AabbBounds min.${axis} (${bounds.min[axis]}) exceeds max.${axis} (${bounds.max[axis]})`
      );
      valid = false;
    }
  }
  return valid;
}

function scanForNonSerializableLeaks(value, path, errors, seen = new WeakSet()) {
  if (value === null || value === undefined) return;
  const t = typeof value;
  if (t === 'function' || t === 'symbol') {
    pushError(errors, path, 'NON_SERIALIZABLE', `Non-serializable ${t} value is forbidden in persisted state`);
    return;
  }
  if (t !== 'object') return;
  if (seen.has(value)) {
    pushError(errors, path, 'CIRCULAR_REFERENCE', 'Circular object reference is forbidden in persisted state');
    return;
  }
  seen.add(value);

  if (
    value.isObject3D === true ||
    value.isMesh === true ||
    value.isMaterial === true ||
    value.isTexture === true ||
    value.isBufferGeometry === true ||
    typeof value.nodeType === 'number'
  ) {
    pushError(
      errors,
      path,
      'RUNTIME_OBJECT_LEAK',
      'Three.js rendering objects and DOM nodes are forbidden in serialized saves'
    );
    return;
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanForNonSerializableLeaks(value[i], `${path}[${i}]`, errors, seen);
    }
    return;
  }

  for (const [key, nested] of Object.entries(value)) {
    scanForNonSerializableLeaks(nested, path ? `${path}.${key}` : key, errors, seen);
  }
}

/**
 * Validates contractVersion against the frozen compatible range.
 */
export function validateContractVersion(
  version,
  range = CONTRACT_COMPATIBLE_RANGE,
  path = 'contractVersion'
) {
  const errors = [];
  if (!isPositiveInteger(version)) {
    pushError(
      errors,
      path,
      'INVALID_CONTRACT_VERSION',
      `Expected positive integer contractVersion, received ${JSON.stringify(version)}`
    );
    return makeResult(errors);
  }
  const min = isPositiveInteger(range?.min) ? range.min : CONTRACT_COMPATIBLE_RANGE.min;
  const max = isPositiveInteger(range?.max) ? range.max : CONTRACT_COMPATIBLE_RANGE.max;
  if (version < min || version > max) {
    pushError(
      errors,
      path,
      'INCOMPATIBLE_CONTRACT_VERSION',
      `contractVersion ${version} is outside supported range [${min}, ${max}]`
    );
  }
  return makeResult(errors);
}

/**
 * Validates canonical length/time/angle/currency units.
 */
export function validateUnits(units, path = 'units') {
  const errors = [];
  if (!isPlainObject(units)) {
    pushError(errors, path, 'MISSING_UNITS', 'Expected units metadata object');
    return makeResult(errors);
  }
  if (units.length !== CANONICAL_UNITS.length) {
    pushError(
      errors,
      `${path}.length`,
      'INVALID_LENGTH_UNIT',
      `Length unit must be "${CANONICAL_UNITS.length}", received ${JSON.stringify(units.length)}`
    );
  }
  if (units.time !== CANONICAL_UNITS.time) {
    pushError(
      errors,
      `${path}.time`,
      'INVALID_TIME_UNIT',
      `Time unit must be "${CANONICAL_UNITS.time}", received ${JSON.stringify(units.time)}`
    );
  }
  if (units.angle !== CANONICAL_UNITS.angle) {
    pushError(
      errors,
      `${path}.angle`,
      'INVALID_ANGLE_UNIT',
      `Angle unit must be "${CANONICAL_UNITS.angle}", received ${JSON.stringify(units.angle)}`
    );
  }
  if (units.currency !== CANONICAL_UNITS.currency) {
    pushError(
      errors,
      `${path}.currency`,
      'INVALID_CURRENCY_UNIT',
      `Currency unit must be "${CANONICAL_UNITS.currency}", received ${JSON.stringify(units.currency)}`
    );
  }
  if (
    units.currencyMinorUnit !== undefined &&
    units.currencyMinorUnit !== CANONICAL_UNITS.currencyMinorUnit
  ) {
    pushError(
      errors,
      `${path}.currencyMinorUnit`,
      'INVALID_CURRENCY_MINOR_UNIT',
      `Currency minor unit must be "${CANONICAL_UNITS.currencyMinorUnit}"`
    );
  }
  if (
    units.currencyMinorPerMajor !== undefined &&
    units.currencyMinorPerMajor !== CANONICAL_UNITS.currencyMinorPerMajor
  ) {
    pushError(
      errors,
      `${path}.currencyMinorPerMajor`,
      'INVALID_CURRENCY_SCALE',
      `currencyMinorPerMajor must be ${CANONICAL_UNITS.currencyMinorPerMajor}`
    );
  }
  return makeResult(errors);
}

/**
 * Validates canonical coordinate system conventions (+Y up, +Z forward, feet y = 0).
 */
export function validateCoordinates(coordinates, path = 'coordinates') {
  const errors = [];
  if (!isPlainObject(coordinates)) {
    pushError(errors, path, 'MISSING_COORDINATES', 'Expected coordinates metadata object');
    return makeResult(errors);
  }
  if (coordinates.up !== CANONICAL_COORDINATES.up) {
    pushError(
      errors,
      `${path}.up`,
      'INVALID_UP_AXIS',
      `Up axis must be "${CANONICAL_COORDINATES.up}", received ${JSON.stringify(coordinates.up)}`
    );
  }
  if (coordinates.characterForward !== CANONICAL_COORDINATES.characterForward) {
    pushError(
      errors,
      `${path}.characterForward`,
      'INVALID_FORWARD_AXIS',
      `Forward axis must be "${CANONICAL_COORDINATES.characterForward}"`
    );
  }
  if (coordinates.actorOrigin !== CANONICAL_COORDINATES.actorOrigin) {
    pushError(
      errors,
      `${path}.actorOrigin`,
      'INVALID_ACTOR_ORIGIN',
      `Actor origin must be "${CANONICAL_COORDINATES.actorOrigin}"`
    );
  }
  if (coordinates.pivotY !== undefined && coordinates.pivotY !== 0) {
    pushError(errors, `${path}.pivotY`, 'INVALID_PIVOT_Y', 'Canonical pivotY must be 0');
  }
  return makeResult(errors);
}

/**
 * Checks a string or nested object/array for zero-emoji and zero-spaced-middle-dot hygiene.
 */
export function validateTextHygiene(value, path = 'text') {
  const errors = [];
  const seen = new WeakSet();

  function walk(node, currentPath) {
    if (typeof node === 'string') {
      if (EMOJI_PATTERN.test(node)) {
        pushError(
          errors,
          currentPath,
          'EMOJI_FORBIDDEN',
          'Unicode emoji characters are strictly forbidden'
        );
      }
      if (SPACED_MIDDLE_DOT_PATTERN.test(node)) {
        pushError(
          errors,
          currentPath,
          'SPACED_DOT_FORBIDDEN',
          'Spaced middle-dot separators are strictly forbidden'
        );
      }
      return;
    }
    if (!node || typeof node !== 'object') return;
    if (seen.has(node)) return;
    seen.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], `${currentPath}[${i}]`);
      }
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      walk(v, currentPath ? `${currentPath}.${k}` : k);
    }
  }

  walk(value, path);
  return makeResult(errors);
}

/**
 * Checks strings, primitive lists, or descriptors for forbidden smooth Three.js primitives.
 */
export function validateNoSmoothPrimitives(input, path = 'geometry') {
  const errors = [];
  const seen = new WeakSet();

  function walk(node, currentPath) {
    if (typeof node === 'string') {
      const match = node.match(FORBIDDEN_SMOOTH_REGEX);
      if (match) {
        pushError(
          errors,
          currentPath,
          'SMOOTH_PRIMITIVE_FORBIDDEN',
          `Smooth primitive "${match[0]}" is forbidden; use stepped micro-voxel geometry`
        );
      }
      return;
    }
    if (!node || typeof node !== 'object') return;
    if (seen.has(node)) return;
    seen.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], `${currentPath}[${i}]`);
      }
      return;
    }
    if (node.usesSmoothPrimitives === true) {
      pushError(
        errors,
        `${currentPath}.usesSmoothPrimitives`,
        'SMOOTH_PRIMITIVE_FORBIDDEN',
        'usesSmoothPrimitives must be strictly false'
      );
    }
    if (typeof node.geometryMode === 'string' && node.geometryMode.toLowerCase().includes('smooth')) {
      pushError(
        errors,
        `${currentPath}.geometryMode`,
        'SMOOTH_PRIMITIVE_FORBIDDEN',
        `Smooth geometryMode "${node.geometryMode}" is forbidden`
      );
    }
    for (const [k, v] of Object.entries(node)) {
      walk(v, currentPath ? `${currentPath}.${k}` : k);
    }
  }

  walk(input, path);
  return makeResult(errors);
}

export function validateWorldClockState(clock, path = 'clock') {
  const errors = [];
  if (!isPlainObject(clock)) {
    pushError(errors, path, 'MISSING_CLOCK', 'Expected WorldClockState object');
    return makeResult(errors);
  }
  if (clock.schemaVersion !== 1) {
    pushError(errors, `${path}.schemaVersion`, 'INVALID_CLOCK_SCHEMA', 'WorldClockState.schemaVersion must be 1');
  }
  if (!isFiniteNumber(clock.totalGameSeconds) || clock.totalGameSeconds < 0) {
    pushError(
      errors,
      `${path}.totalGameSeconds`,
      'INVALID_GAME_SECONDS',
      'totalGameSeconds must be a finite number >= 0'
    );
  }
  if (
    !isFiniteNumber(clock.fractionalSecond) ||
    clock.fractionalSecond < 0 ||
    clock.fractionalSecond >= 1
  ) {
    pushError(
      errors,
      `${path}.fractionalSecond`,
      'INVALID_FRACTIONAL_SECOND',
      'fractionalSecond must be in [0, 1)'
    );
  }
  if (!isNonNegativeInteger(clock.epochDay)) {
    pushError(errors, `${path}.epochDay`, 'INVALID_EPOCH_DAY', 'epochDay must be a non-negative integer');
  }
  if (!isNonEmptyString(clock.calendarId)) {
    pushError(errors, `${path}.calendarId`, 'MISSING_CALENDAR_ID', 'calendarId must be a non-empty string');
  }
  if (!isFiniteNumber(clock.baseRate) || clock.baseRate <= 0) {
    pushError(errors, `${path}.baseRate`, 'INVALID_BASE_RATE', 'baseRate must be a positive finite number');
  }
  if (!isNonNegativeInteger(clock.lastEventSequence)) {
    pushError(
      errors,
      `${path}.lastEventSequence`,
      'INVALID_SEQUENCE',
      'lastEventSequence must be a non-negative integer'
    );
  }
  return makeResult(errors);
}

export function validateBodyProfile(profile, path = 'bodyProfile') {
  const errors = [];
  if (!isPlainObject(profile)) {
    pushError(errors, path, 'MISSING_BODY_PROFILE', 'Expected BodyProfile object');
    return makeResult(errors);
  }
  if (!isNonEmptyString(profile.raceId)) {
    pushError(errors, `${path}.raceId`, 'MISSING_RACE_ID', 'BodyProfile.raceId is required');
  }
  const positiveFields = [
    'stature',
    'shoulderWidth',
    'chestDepth',
    'waistWidth',
    'hipWidth',
    'armLength',
    'legLength',
    'headScale',
  ];
  for (const field of positiveFields) {
    if (!isFiniteNumber(profile[field]) || profile[field] <= 0) {
      pushError(
        errors,
        `${path}.${field}`,
        'INVALID_DIMENSION',
        `BodyProfile.${field} must be a positive finite number in meters`
      );
    }
  }
  if (!isFiniteNumber(profile.footPlaneY) || Math.abs(profile.footPlaneY) > 1e-6) {
    pushError(
      errors,
      `${path}.footPlaneY`,
      'NON_ZERO_FOOT_PLANE',
      'BodyProfile.footPlaneY must be 0 (canonical feet-plane origin)'
    );
  }
  return makeResult(errors);
}

export function validateAppearanceMorph(morph, path = 'appearanceMorph') {
  const errors = [];
  if (!isPlainObject(morph)) {
    pushError(errors, path, 'MISSING_APPEARANCE_MORPH', 'Expected AppearanceMorph object');
    return makeResult(errors);
  }
  const requiredStrings = [
    'faceShapeId',
    'hairstyleId',
    'hairColorId',
    'eyeStyleId',
    'facialMarkId',
    'skinToneId',
    'morphHash',
  ];
  for (const field of requiredStrings) {
    if (!isNonEmptyString(morph[field])) {
      pushError(errors, `${path}.${field}`, 'MISSING_FIELD', `AppearanceMorph.${field} is required`);
    }
  }
  if (!BODY_BUILD_IDS.includes(morph.bodyBuildId)) {
    pushError(
      errors,
      `${path}.bodyBuildId`,
      'INVALID_BODY_BUILD',
      `bodyBuildId must be one of ${BODY_BUILD_IDS.join(', ')}`
    );
  }
  if (!isFiniteNumber(morph.heightScale) || morph.heightScale < 0.88 || morph.heightScale > 1.14) {
    pushError(
      errors,
      `${path}.heightScale`,
      'HEIGHT_SCALE_OUT_OF_RANGE',
      'AppearanceMorph.heightScale must be within [0.88, 1.14]'
    );
  }
  return makeResult(errors);
}

export function validateCharacterRecord(character, path = 'character') {
  const errors = [];
  if (!isPlainObject(character)) {
    pushError(errors, path, 'MISSING_CHARACTER', 'Expected CharacterRecord object');
    return makeResult(errors);
  }

  for (const alias of FORBIDDEN_MONEY_ALIASES) {
    if (alias in character) {
      pushError(
        errors,
        `${path}.${alias}`,
        'FORBIDDEN_PARALLEL_CURRENCY_FIELD',
        `Use canonical "goldGp" instead of parallel field "${alias}"`
      );
    }
  }
  if ('backgroundOriginId' in character) {
    pushError(
      errors,
      `${path}.backgroundOriginId`,
      'LEGACY_FIELD_LEAK',
      'Use canonical "originId" instead of legacy "backgroundOriginId"'
    );
  }

  for (const field of ['id', 'name', 'raceId', 'classId', 'originId']) {
    if (!isNonEmptyString(character[field])) {
      pushError(errors, `${path}.${field}`, 'MISSING_FIELD', `CharacterRecord.${field} is required`);
    }
  }
  if (!isPositiveInteger(character.level)) {
    pushError(errors, `${path}.level`, 'INVALID_LEVEL', 'CharacterRecord.level must be an integer >= 1');
  }
  if (!isPlainObject(character.abilities)) {
    pushError(errors, `${path}.abilities`, 'MISSING_ABILITIES', 'CharacterRecord.abilities is required');
  } else {
    for (const ab of ABILITY_KEYS) {
      const score = character.abilities[ab];
      if (!isPositiveInteger(score) || score > 30) {
        pushError(
          errors,
          `${path}.abilities.${ab}`,
          'INVALID_ABILITY_SCORE',
          `Ability ${ab} must be an integer in [1, 30]`
        );
      }
    }
  }

  errors.push(...validateBodyProfile(character.bodyProfile, `${path}.bodyProfile`).errors);
  errors.push(...validateAppearanceMorph(character.appearanceMorph, `${path}.appearanceMorph`).errors);
  checkVec3(character.spawnWorldPos, `${path}.spawnWorldPos`, errors);

  if (!isFiniteNumber(character.goldGp) || character.goldGp < 0) {
    pushError(errors, `${path}.goldGp`, 'INVALID_GOLD_GP', 'CharacterRecord.goldGp must be a finite number >= 0');
  }
  if (!Array.isArray(character.inventory)) {
    pushError(errors, `${path}.inventory`, 'INVALID_INVENTORY', 'CharacterRecord.inventory must be an array');
  } else {
    for (let i = 0; i < character.inventory.length; i += 1) {
      const item = character.inventory[i];
      if (!isPlainObject(item) || !isNonEmptyString(item.id) || !isPositiveInteger(item.quantity)) {
        pushError(
          errors,
          `${path}.inventory[${i}]`,
          'INVALID_INVENTORY_ENTRY',
          'Each inventory entry requires non-empty string id and positive integer quantity'
        );
      }
    }
  }

  if (typeof character.name === 'string') {
    errors.push(...validateTextHygiene(character.name, `${path}.name`).errors);
  }
  return makeResult(errors);
}

/**
 * Validates a canonical SaveEnvelope including schema/contract version, units,
 * V19 fidelity markers, serializability, and checksum format.
 */
export function validateSaveEnvelope(envelope, options = {}) {
  const errors = [];
  if (!isPlainObject(envelope)) {
    pushError(errors, 'saveEnvelope', 'INVALID_ENVELOPE', 'SaveEnvelope must be a plain object');
    return makeResult(errors);
  }

  errors.push(...validateContractVersion(envelope.contractVersion, options.contractRange, 'contractVersion').errors);

  const minSchema = options.minSchemaVersion ?? SUPPORTED_SAVE_ENVELOPE_VERSIONS[0];
  const maxSchema =
    options.maxSchemaVersion ??
    SUPPORTED_SAVE_ENVELOPE_VERSIONS[SUPPORTED_SAVE_ENVELOPE_VERSIONS.length - 1];
  if (!isPositiveInteger(envelope.schemaVersion)) {
    pushError(errors, 'schemaVersion', 'INVALID_SCHEMA_VERSION', 'schemaVersion must be a positive integer');
  } else if (envelope.schemaVersion < minSchema) {
    pushError(
      errors,
      'schemaVersion',
      'UNMIGRATED_SAVE_VERSION',
      `schemaVersion ${envelope.schemaVersion} is below canonical minimum ${minSchema}; run SaveMigrationRegistry first`
    );
  } else if (envelope.schemaVersion > maxSchema) {
    pushError(
      errors,
      'schemaVersion',
      'FUTURE_SCHEMA_VERSION',
      `schemaVersion ${envelope.schemaVersion} exceeds max supported ${maxSchema}; do not downgrade-overwrite`
    );
  }

  if (!isNonEmptyString(envelope.gameVersion)) {
    pushError(errors, 'gameVersion', 'MISSING_FIELD', 'gameVersion is required');
  }
  if (!isNonEmptyString(envelope.campaignId)) {
    pushError(errors, 'campaignId', 'MISSING_FIELD', 'campaignId is required');
  }
  if (!isNonEmptyString(envelope.slotId) || !SLOT_ID_PATTERN.test(envelope.slotId)) {
    pushError(errors, 'slotId', 'INVALID_SLOT_ID', 'slotId must be a valid lowercase slot identifier');
  }
  if (!isNonNegativeInteger(envelope.revision)) {
    pushError(errors, 'revision', 'INVALID_REVISION', 'revision must be a non-negative integer');
  }
  if (!isNonEmptyString(envelope.savedAtUtc) || Number.isNaN(Date.parse(envelope.savedAtUtc))) {
    pushError(errors, 'savedAtUtc', 'INVALID_TIMESTAMP', 'savedAtUtc must be a valid ISO-8601 UTC timestamp');
  }

  errors.push(...validateUnits(envelope.units, 'units').errors);

  if (!isPlainObject(envelope.world)) {
    pushError(errors, 'world', 'MISSING_WORLD', 'world snapshot object is required');
  } else {
    if (!isNonEmptyString(envelope.world.seed)) {
      pushError(errors, 'world.seed', 'MISSING_FIELD', 'world.seed is required');
    }
    if (!isPositiveInteger(envelope.world.generatorVersion)) {
      pushError(
        errors,
        'world.generatorVersion',
        'INVALID_GENERATOR_VERSION',
        'world.generatorVersion must be a positive integer'
      );
    }
    if (!isNonEmptyString(envelope.world.regionId)) {
      pushError(errors, 'world.regionId', 'MISSING_FIELD', 'world.regionId is required');
    }
    if (!isPlainObject(envelope.world.worldDeltas)) {
      pushError(errors, 'world.worldDeltas', 'MISSING_WORLD_DELTAS', 'world.worldDeltas must be a plain object');
    }
  }

  errors.push(...validateCharacterRecord(envelope.character, 'character').errors);

  if (!Array.isArray(envelope.party)) {
    pushError(errors, 'party', 'INVALID_PARTY', 'party must be an array');
  } else {
    for (let i = 0; i < envelope.party.length; i += 1) {
      errors.push(...validateCharacterRecord(envelope.party[i], `party[${i}]`).errors);
    }
  }

  errors.push(...validateWorldClockState(envelope.clock, 'clock').errors);

  if (!isPlainObject(envelope.systems)) {
    pushError(errors, 'systems', 'MISSING_SYSTEMS', 'systems snapshot object is required');
  } else {
    for (const sysKey of SAVE_SYSTEM_KEYS) {
      if (!(sysKey in envelope.systems)) {
        pushError(
          errors,
          `systems.${sysKey}`,
          'MISSING_SYSTEM_SLICE',
          `systems.${sysKey} must be explicitly present (object or null)`
        );
      } else if (envelope.systems[sysKey] !== null && !isPlainObject(envelope.systems[sysKey])) {
        pushError(
          errors,
          `systems.${sysKey}`,
          'INVALID_SYSTEM_SLICE',
          `systems.${sysKey} must be a plain object or null`
        );
      }
    }
  }

  if (envelope.rngState !== null && !isPlainObject(envelope.rngState)) {
    pushError(errors, 'rngState', 'INVALID_RNG_STATE', 'rngState must be a plain object or null');
  }

  if (!isPlainObject(envelope.v19Fidelity)) {
    pushError(errors, 'v19Fidelity', 'MISSING_V19_FIDELITY', 'v19Fidelity markers object is required');
  } else {
    const f = envelope.v19Fidelity;
    if (!isPositiveInteger(f.legacySourceVersion) || f.legacySourceVersion > maxSchema) {
      pushError(
        errors,
        'v19Fidelity.legacySourceVersion',
        'INVALID_LEGACY_SOURCE_VERSION',
        `legacySourceVersion must be an integer in [1, ${maxSchema}]`
      );
    }
    if (typeof f.migratedFromLegacy !== 'boolean') {
      pushError(errors, 'v19Fidelity.migratedFromLegacy', 'INVALID_BOOLEAN', 'migratedFromLegacy must be boolean');
    }
    if (f.forbiddenAffinityNumbersScrubbed !== true) {
      pushError(
        errors,
        'v19Fidelity.forbiddenAffinityNumbersScrubbed',
        'AFFINITY_SCRUB_REQUIRED',
        'forbiddenAffinityNumbersScrubbed must be true'
      );
    }
    if (!isPlainObject(f.v19DomainsPreserved)) {
      pushError(
        errors,
        'v19Fidelity.v19DomainsPreserved',
        'MISSING_V19_DOMAINS',
        'v19DomainsPreserved map is required'
      );
    } else {
      for (const domKey of V19_DOMAIN_KEYS) {
        if (typeof f.v19DomainsPreserved[domKey] !== 'boolean') {
          pushError(
            errors,
            `v19Fidelity.v19DomainsPreserved.${domKey}`,
            'INVALID_BOOLEAN',
            `v19DomainsPreserved.${domKey} must be boolean`
          );
        }
      }
    }
    if (!Array.isArray(f.migrationConflicts) || !f.migrationConflicts.every((c) => typeof c === 'string')) {
      pushError(
        errors,
        'v19Fidelity.migrationConflicts',
        'INVALID_CONFLICTS_ARRAY',
        'migrationConflicts must be an array of strings'
      );
    }
  }

  if (!isPlainObject(envelope.extensions)) {
    pushError(errors, 'extensions', 'MISSING_EXTENSIONS', 'extensions must be a plain object');
  }

  if (!isNonEmptyString(envelope.checksum) || !CHECKSUM_PATTERN.test(envelope.checksum)) {
    pushError(errors, 'checksum', 'INVALID_CHECKSUM', 'checksum must be a valid 8-64 character hex digest');
  }

  if (
    envelope.crc32Signature !== undefined &&
    (!isNonEmptyString(envelope.crc32Signature) || !CHECKSUM_PATTERN.test(envelope.crc32Signature))
  ) {
    pushError(errors, 'crc32Signature', 'INVALID_CRC32', 'crc32Signature must be a valid hex digest');
  }

  scanForNonSerializableLeaks(envelope, '', errors);

  return makeResult(errors);
}

/**
 * Validates a DomainEvent record emitted by authoritative state owners.
 */
export function validateDomainEvent(event, path = 'event') {
  const errors = [];
  if (!isPlainObject(event)) {
    pushError(errors, path, 'INVALID_EVENT', 'DomainEvent must be a plain object');
    return makeResult(errors);
  }
  if (!isNonEmptyString(event.eventId)) {
    pushError(errors, `${path}.eventId`, 'MISSING_FIELD', 'DomainEvent.eventId is required');
  }
  if (!isNonEmptyString(event.type)) {
    pushError(errors, `${path}.type`, 'MISSING_FIELD', 'DomainEvent.type is required');
  }
  if (!isNonEmptyString(event.sessionId)) {
    pushError(errors, `${path}.sessionId`, 'MISSING_FIELD', 'DomainEvent.sessionId is required');
  }
  if (!isNonNegativeInteger(event.sequence)) {
    pushError(errors, `${path}.sequence`, 'INVALID_SEQUENCE', 'DomainEvent.sequence must be a non-negative integer');
  }
  if (!isNonNegativeInteger(event.revision)) {
    pushError(errors, `${path}.revision`, 'INVALID_REVISION', 'DomainEvent.revision must be a non-negative integer');
  }
  if (!isFiniteNumber(event.timestampMs) || event.timestampMs < 0) {
    pushError(
      errors,
      `${path}.timestampMs`,
      'INVALID_TIMESTAMP',
      'DomainEvent.timestampMs must be a finite number >= 0'
    );
  }
  if (event.payload === undefined) {
    pushError(errors, `${path}.payload`, 'MISSING_PAYLOAD', 'DomainEvent.payload must be defined');
  }
  return makeResult(errors);
}

/**
 * Validates a CommandResult returned by CommandBus or domain services.
 */
export function validateCommandResult(result) {
  const errors = [];
  if (!isPlainObject(result)) {
    pushError(errors, 'commandResult', 'INVALID_COMMAND_RESULT', 'CommandResult must be a plain object');
    return makeResult(errors);
  }

  if (result.contractVersion !== undefined) {
    errors.push(...validateContractVersion(result.contractVersion, CONTRACT_COMPATIBLE_RANGE, 'contractVersion').errors);
  }
  if (!isNonEmptyString(result.commandId)) {
    pushError(errors, 'commandId', 'MISSING_COMMAND_ID', 'CommandResult.commandId is required');
  }
  if (typeof result.ok !== 'boolean') {
    pushError(errors, 'ok', 'INVALID_OK_FLAG', 'CommandResult.ok must be a boolean');
  }
  if (!isNonNegativeInteger(result.committedRevision)) {
    pushError(
      errors,
      'committedRevision',
      'INVALID_REVISION',
      'CommandResult.committedRevision must be a non-negative integer'
    );
  }
  if (!Array.isArray(result.events)) {
    pushError(errors, 'events', 'INVALID_EVENTS', 'CommandResult.events must be an array');
  } else {
    if (result.ok === false && result.events.length > 0) {
      pushError(
        errors,
        'events',
        'FAILED_COMMAND_EMITTED_EVENTS',
        'Failed CommandResult (ok = false) MUST NOT emit committed domain events'
      );
    }
    for (let i = 0; i < result.events.length; i += 1) {
      errors.push(...validateDomainEvent(result.events[i], `events[${i}]`).errors);
    }
  }

  if (result.ok === false) {
    if (!isNonEmptyString(result.code)) {
      pushError(
        errors,
        'code',
        'MISSING_ERROR_CODE',
        'Failed CommandResult (ok = false) must provide a non-empty error code'
      );
    }
    if (result.message !== undefined && typeof result.message === 'string') {
      errors.push(...validateTextHygiene(result.message, 'message').errors);
    }
  }

  if (result.units !== undefined) {
    errors.push(...validateUnits(result.units, 'units').errors);
  }

  return makeResult(errors);
}

/**
 * Validates a runtime WorldSession instance for required ownership handles and
 * deterministic teardown contract compliance.
 */
export function validateWorldSession(session) {
  const errors = [];
  if (!session || typeof session !== 'object' || Array.isArray(session)) {
    pushError(errors, 'worldSession', 'INVALID_SESSION', 'WorldSession must be an object');
    return makeResult(errors);
  }

  errors.push(...validateContractVersion(session.contractVersion, CONTRACT_COMPATIBLE_RANGE, 'contractVersion').errors);

  if (!isNonEmptyString(session.id)) {
    pushError(errors, 'id', 'MISSING_SESSION_ID', 'WorldSession.id is required');
  }
  if (!isNonEmptyString(session.campaignId)) {
    pushError(errors, 'campaignId', 'MISSING_CAMPAIGN_ID', 'WorldSession.campaignId is required');
  }
  if (!WORLD_SESSION_STATES.includes(session.state)) {
    pushError(
      errors,
      'state',
      'INVALID_SESSION_STATE',
      `WorldSession.state must be one of ${WORLD_SESSION_STATES.join(', ')}`
    );
  }

  if (session.units !== undefined) {
    errors.push(...validateUnits(session.units, 'units').errors);
  }
  if (session.coordinates !== undefined) {
    errors.push(...validateCoordinates(session.coordinates, 'coordinates').errors);
  }

  if (
    !session.abortController ||
    typeof session.abortController !== 'object' ||
    typeof session.abortController.abort !== 'function' ||
    !session.abortController.signal ||
    typeof session.abortController.signal.aborted !== 'boolean'
  ) {
    pushError(
      errors,
      'abortController',
      'INVALID_ABORT_CONTROLLER',
      'WorldSession.abortController must provide abort() and signal.aborted'
    );
  } else if (session.state === 'DISPOSED' && session.abortController.signal.aborted !== true) {
    pushError(
      errors,
      'abortController.signal.aborted',
      'UNABORTED_DISPOSED_SESSION',
      'DISPOSED WorldSession must have abortController.signal.aborted === true'
    );
  }

  if (
    !session.resources ||
    typeof session.resources !== 'object' ||
    typeof session.resources.retain !== 'function' ||
    typeof session.resources.release !== 'function' ||
    typeof session.resources.onDispose !== 'function' ||
    typeof session.resources.dispose !== 'function'
  ) {
    pushError(
      errors,
      'resources',
      'INVALID_RESOURCE_SCOPE',
      'WorldSession.resources must implement ResourceScope (retain, release, onDispose, dispose)'
    );
  }

  if (
    !session.world ||
    typeof session.world !== 'object' ||
    typeof session.world.querySupport !== 'function' ||
    typeof session.world.dispose !== 'function'
  ) {
    pushError(
      errors,
      'world',
      'INVALID_SPATIAL_WORLD',
      'WorldSession.world must implement querySupport() and dispose()'
    );
  }

  if (
    !session.clock ||
    typeof session.clock !== 'object' ||
    typeof session.clock.getState !== 'function' ||
    typeof session.clock.acquirePause !== 'function' ||
    typeof session.clock.dispose !== 'function'
  ) {
    pushError(
      errors,
      'clock',
      'INVALID_WORLD_CLOCK',
      'WorldSession.clock must implement getState(), acquirePause(), and dispose()'
    );
  }

  if (!session.actors || typeof session.actors !== 'object' || typeof session.actors.dispose !== 'function') {
    pushError(errors, 'actors', 'INVALID_ACTOR_REGISTRY', 'WorldSession.actors must implement dispose()');
  }

  if (session.network !== null) {
    if (
      !session.network ||
      typeof session.network !== 'object' ||
      !CONNECTION_STATES.includes(session.network.state) ||
      typeof session.network.disconnect !== 'function' ||
      typeof session.network.dispose !== 'function'
    ) {
      pushError(
        errors,
        'network',
        'INVALID_NETWORK_RUNTIME',
        'WorldSession.network must be null or a valid NetworkRuntime with state, disconnect(), and dispose()'
      );
    }
  }

  if (typeof session.dispose !== 'function') {
    pushError(errors, 'dispose', 'MISSING_DISPOSE', 'WorldSession.dispose() is required');
  }
  if (typeof session.assertReleased !== 'function') {
    pushError(errors, 'assertReleased', 'MISSING_ASSERT_RELEASED', 'WorldSession.assertReleased() is required');
  }

  return makeResult(errors);
}

/**
 * Validates an offline-baked atlas IconRecipe on an asset entry or garment.
 */
export function validateIconRecipe(recipe, path = 'iconRecipe') {
  const errors = [];
  if (!isPlainObject(recipe)) {
    pushError(errors, path, 'MISSING_ICON_RECIPE', 'IconRecipe object is required');
    return makeResult(errors);
  }
  if (!isNonEmptyString(recipe.recipeId)) {
    pushError(errors, `${path}.recipeId`, 'MISSING_FIELD', 'IconRecipe.recipeId is required');
  }
  if (!isNonEmptyString(recipe.assetId)) {
    pushError(errors, `${path}.assetId`, 'MISSING_FIELD', 'IconRecipe.assetId is required');
  }
  if (recipe.track !== 'atlas') {
    pushError(errors, `${path}.track`, 'INVALID_ICON_TRACK', 'Asset IconRecipe.track must be "atlas"');
  }
  if (recipe.projection !== 'orthographic') {
    pushError(
      errors,
      `${path}.projection`,
      'INVALID_PROJECTION',
      'IconRecipe.projection must be "orthographic"'
    );
  }
  if (!isNonEmptyString(recipe.geometryId)) {
    pushError(errors, `${path}.geometryId`, 'MISSING_FIELD', 'IconRecipe.geometryId is required');
  }
  if (
    !isPositiveInteger(recipe.bakeResolutionPx) ||
    recipe.bakeResolutionPx < 64 ||
    recipe.bakeResolutionPx > 1024
  ) {
    pushError(
      errors,
      `${path}.bakeResolutionPx`,
      'INVALID_BAKE_RESOLUTION',
      'IconRecipe.bakeResolutionPx must be an integer in [64, 1024]'
    );
  }
  if (recipe.outputSizePx !== 96 && recipe.outputSizePx !== 128) {
    pushError(
      errors,
      `${path}.outputSizePx`,
      'INVALID_OUTPUT_SIZE',
      'IconRecipe.outputSizePx must be 96 or 128'
    );
  }
  if (
    recipe.cameraFramingRatio !== undefined &&
    (!isFiniteNumber(recipe.cameraFramingRatio) ||
      recipe.cameraFramingRatio < 0.5 ||
      recipe.cameraFramingRatio > 0.95)
  ) {
    pushError(
      errors,
      `${path}.cameraFramingRatio`,
      'INVALID_FRAMING_RATIO',
      'cameraFramingRatio must be within [0.5, 0.95]'
    );
  }
  if (
    recipe.safePaddingRatio !== undefined &&
    (!isFiniteNumber(recipe.safePaddingRatio) ||
      recipe.safePaddingRatio < 0.04 ||
      recipe.safePaddingRatio > 0.25)
  ) {
    pushError(
      errors,
      `${path}.safePaddingRatio`,
      'INVALID_PADDING_RATIO',
      'safePaddingRatio must be within [0.04, 0.25]'
    );
  }
  if (recipe.tintChannels !== undefined) {
    const allowed = ['primary', 'secondary', 'fixed'];
    if (
      !Array.isArray(recipe.tintChannels) ||
      !recipe.tintChannels.every((ch) => allowed.includes(ch))
    ) {
      pushError(
        errors,
        `${path}.tintChannels`,
        'INVALID_TINT_CHANNELS',
        'tintChannels entries must be primary, secondary, or fixed'
      );
    }
  }
  errors.push(...validateTextHygiene(recipe, path).errors);
  return makeResult(errors);
}

function validateColliderBasic(collider, path, errors) {
  if (!isPlainObject(collider)) {
    pushError(errors, path, 'INVALID_COLLIDER', 'Collider must be an object');
    return;
  }
  if (!isNonEmptyString(collider.id)) {
    pushError(errors, `${path}.id`, 'MISSING_FIELD', 'Collider.id is required');
  }
  const allowedKinds = ['aabb', 'obb', 'capsule', 'compound'];
  if (!allowedKinds.includes(collider.kind)) {
    pushError(
      errors,
      `${path}.kind`,
      'INVALID_COLLIDER_KIND',
      `Collider.kind must be one of ${allowedKinds.join(', ')}`
    );
  }
  if (typeof collider.isTrigger !== 'boolean') {
    pushError(errors, `${path}.isTrigger`, 'INVALID_BOOLEAN', 'Collider.isTrigger must be boolean');
  }
  if (!Number.isInteger(collider.floorId)) {
    pushError(errors, `${path}.floorId`, 'INVALID_FLOOR_ID', 'Collider.floorId must be an integer');
  }
  if (!isNonNegativeInteger(collider.revision)) {
    pushError(errors, `${path}.revision`, 'INVALID_REVISION', 'Collider.revision must be a non-negative integer');
  }
  if (collider.kind === 'aabb' || collider.kind === 'compound') {
    checkAabbBounds(collider.bounds, `${path}.bounds`, errors);
  }
}

/**
 * Validates a single Track C AssetEntryDescriptor against spatial, pivot,
 * voxel budget, iconRecipe, category metadata, no-smooth-primitive, and text
 * hygiene gates.
 */
export function validateAssetEntryDescriptor(entry, path = 'entry') {
  const errors = [];
  if (!isPlainObject(entry)) {
    pushError(errors, path, 'INVALID_ASSET_ENTRY', 'AssetEntryDescriptor must be a plain object');
    return makeResult(errors);
  }

  if (!isNonEmptyString(entry.id) || !SLUG_PATTERN.test(entry.id)) {
    pushError(errors, `${path}.id`, 'INVALID_ASSET_ID', 'Asset id must be a valid lowercase slug');
  }
  if (!isNonEmptyString(entry.name)) {
    pushError(errors, `${path}.name`, 'MISSING_FIELD', 'Asset name is required');
  }
  if (!isNonEmptyString(entry.nameEn)) {
    pushError(errors, `${path}.nameEn`, 'MISSING_FIELD', 'Asset nameEn is required');
  }
  if (typeof entry.lore !== 'string') {
    pushError(errors, `${path}.lore`, 'INVALID_LORE', 'Asset lore must be a string');
  }

  const categoryBudget = ASSET_BUDGETS[entry.category];
  if (!categoryBudget) {
    pushError(
      errors,
      `${path}.category`,
      'INVALID_ASSET_CATEGORY',
      `Unknown asset category ${JSON.stringify(entry.category)}`
    );
  }
  if (!ASSET_PACK_DOMAINS.includes(entry.domain)) {
    pushError(
      errors,
      `${path}.domain`,
      'INVALID_ASSET_DOMAIN',
      `Unknown asset pack domain ${JSON.stringify(entry.domain)}`
    );
  }
  if (!POLYMORPHIC_BASE_CLASSES.includes(entry.baseClass)) {
    pushError(
      errors,
      `${path}.baseClass`,
      'INVALID_BASE_CLASS',
      `baseClass ${JSON.stringify(entry.baseClass)} is not one of the 26 canonical PolymorphicBaseClasses`
    );
  }
  if (!Array.isArray(entry.tags) || !entry.tags.every((t) => isNonEmptyString(t))) {
    pushError(errors, `${path}.tags`, 'INVALID_TAGS', 'tags must be an array of non-empty strings');
  }

  // Canonical units & coordinate axes
  if (entry.units !== CANONICAL_UNITS.length) {
    pushError(
      errors,
      `${path}.units`,
      'INVALID_LENGTH_UNIT',
      `Asset units must be "${CANONICAL_UNITS.length}", received ${JSON.stringify(entry.units)}`
    );
  }
  if (entry.upAxis !== CANONICAL_COORDINATES.up) {
    pushError(
      errors,
      `${path}.upAxis`,
      'INVALID_UP_AXIS',
      `Asset upAxis must be "${CANONICAL_COORDINATES.up}", received ${JSON.stringify(entry.upAxis)}`
    );
  }
  if (entry.forwardAxis !== CANONICAL_COORDINATES.characterForward) {
    pushError(
      errors,
      `${path}.forwardAxis`,
      'INVALID_FORWARD_AXIS',
      `Asset forwardAxis must be "${CANONICAL_COORDINATES.characterForward}", received ${JSON.stringify(entry.forwardAxis)}`
    );
  }
  if (
    entry.pivotOrigin !== undefined &&
    entry.pivotOrigin !== CANONICAL_COORDINATES.assetPivotOrigin
  ) {
    pushError(
      errors,
      `${path}.pivotOrigin`,
      'INVALID_PIVOT_ORIGIN',
      `pivotOrigin must be "${CANONICAL_COORDINATES.assetPivotOrigin}"`
    );
  }

  // Feet / bottom-center pivot y === 0
  if (checkVec3(entry.pivot, `${path}.pivot`, errors)) {
    if (Math.abs(entry.pivot.y) > 1e-6) {
      pushError(
        errors,
        `${path}.pivot.y`,
        'NON_ZERO_PIVOT_Y',
        `Asset pivot.y must be 0 (feet/bottom-center), received ${entry.pivot.y}`
      );
    }
  }

  const boundsOk = checkAabbBounds(entry.bounds, `${path}.bounds`, errors);
  if (
    boundsOk &&
    categoryBudget &&
    categoryBudget.maxPrimitives > 0 &&
    entry.allowSubmergedBelowZero !== true
  ) {
    if (Math.abs(entry.bounds.min.y) > 0.02) {
      pushError(
        errors,
        `${path}.bounds.min.y`,
        'UNGROUNDED_BOUNDS',
        `3D asset bounds.min.y must sit on ground plane y = 0 (+/-0.02m), received ${entry.bounds.min.y}`
      );
    }
  }

  // Colliders
  if (!Array.isArray(entry.colliders)) {
    pushError(errors, `${path}.colliders`, 'MISSING_COLLIDERS', 'Asset colliders array is required');
  } else {
    for (let i = 0; i < entry.colliders.length; i += 1) {
      validateColliderBasic(entry.colliders[i], `${path}.colliders[${i}]`, errors);
    }
  }

  // Voxel build budget & no-smooth-primitive checks
  if (!isPlainObject(entry.budget)) {
    pushError(errors, `${path}.budget`, 'MISSING_BUDGET', 'VoxelBuildBudget object is required');
  } else {
    const b = entry.budget;
    if (b.category !== entry.category) {
      pushError(
        errors,
        `${path}.budget.category`,
        'BUDGET_CATEGORY_MISMATCH',
        `budget.category (${JSON.stringify(b.category)}) must match entry.category (${JSON.stringify(entry.category)})`
      );
    }
    if (!VOXEL_GEOMETRY_MODES.includes(b.geometryMode)) {
      pushError(
        errors,
        `${path}.budget.geometryMode`,
        'INVALID_GEOMETRY_MODE',
        `geometryMode must be one of ${VOXEL_GEOMETRY_MODES.join(', ')}`
      );
    }
    if (b.usesSmoothPrimitives !== false) {
      pushError(
        errors,
        `${path}.budget.usesSmoothPrimitives`,
        'SMOOTH_PRIMITIVE_FORBIDDEN',
        'budget.usesSmoothPrimitives must be explicitly false'
      );
    }
    if (!isNonNegativeInteger(b.declaredPrimitives)) {
      pushError(
        errors,
        `${path}.budget.declaredPrimitives`,
        'INVALID_PRIMITIVE_COUNT',
        'declaredPrimitives must be a non-negative integer'
      );
    }
    if (!isNonNegativeInteger(b.maxPrimitives)) {
      pushError(
        errors,
        `${path}.budget.maxPrimitives`,
        'INVALID_PRIMITIVE_BUDGET',
        'maxPrimitives must be a non-negative integer'
      );
    }
    if (categoryBudget) {
      if (isNonNegativeInteger(b.maxPrimitives) && b.maxPrimitives > categoryBudget.maxPrimitives) {
        pushError(
          errors,
          `${path}.budget.maxPrimitives`,
          'BUDGET_CAP_EXCEEDED',
          `budget.maxPrimitives (${b.maxPrimitives}) exceeds frozen cap ${categoryBudget.maxPrimitives} for "${entry.category}"`
        );
      }
      if (
        isNonNegativeInteger(b.declaredPrimitives) &&
        (b.declaredPrimitives > categoryBudget.maxPrimitives ||
          (isNonNegativeInteger(b.maxPrimitives) && b.declaredPrimitives > b.maxPrimitives))
      ) {
        pushError(
          errors,
          `${path}.budget.declaredPrimitives`,
          'OVER_PRIMITIVE_BUDGET',
          `declaredPrimitives (${b.declaredPrimitives}) exceeds budget for "${entry.category}" (cap ${categoryBudget.maxPrimitives})`
        );
      }
      if (
        b.declaredVertices !== undefined &&
        (!isNonNegativeInteger(b.declaredVertices) || b.declaredVertices > categoryBudget.maxVertices)
      ) {
        pushError(
          errors,
          `${path}.budget.declaredVertices`,
          'OVER_VERTEX_BUDGET',
          `declaredVertices (${b.declaredVertices}) exceeds cap ${categoryBudget.maxVertices}`
        );
      }
      if (
        b.declaredDrawCalls !== undefined &&
        (!isNonNegativeInteger(b.declaredDrawCalls) || b.declaredDrawCalls > categoryBudget.maxDrawCalls)
      ) {
        pushError(
          errors,
          `${path}.budget.declaredDrawCalls`,
          'OVER_DRAW_CALL_BUDGET',
          `declaredDrawCalls (${b.declaredDrawCalls}) exceeds cap ${categoryBudget.maxDrawCalls}`
        );
      }
    }
    if (!Array.isArray(b.sharedMaterialKeys)) {
      pushError(
        errors,
        `${path}.budget.sharedMaterialKeys`,
        'MISSING_SHARED_MATERIALS',
        'sharedMaterialKeys must be an array'
      );
    } else if (b.declaredPrimitives > 0 && b.sharedMaterialKeys.length === 0) {
      pushError(
        errors,
        `${path}.budget.sharedMaterialKeys`,
        'EMPTY_SHARED_MATERIALS',
        '3D assets with primitives > 0 must declare at least one sharedMaterialKey'
      );
    }
    if (typeof b.instanced !== 'boolean') {
      pushError(errors, `${path}.budget.instanced`, 'INVALID_BOOLEAN', 'budget.instanced must be boolean');
    }
    if (b.declaredPrimitives > 0) {
      if (!isFiniteNumber(b.voxelSizeMeters) || b.voxelSizeMeters <= 0 || b.voxelSizeMeters > 0.5) {
        pushError(
          errors,
          `${path}.budget.voxelSizeMeters`,
          'INVALID_VOXEL_SIZE',
          'voxelSizeMeters must be a finite number in (0, 0.5]'
        );
      }
    }
    if (b.geometryPrimitives !== undefined) {
      if (!Array.isArray(b.geometryPrimitives)) {
        pushError(
          errors,
          `${path}.budget.geometryPrimitives`,
          'INVALID_GEOMETRY_PRIMITIVES',
          'budget.geometryPrimitives must be an array of strings when specified'
        );
      } else {
        for (let i = 0; i < b.geometryPrimitives.length; i += 1) {
          const prim = String(b.geometryPrimitives[i] ?? '').toLowerCase().replace(/geometry$/, '');
          if (FORBIDDEN_SMOOTH_TOKENS.includes(prim)) {
            pushError(
              errors,
              `${path}.budget.geometryPrimitives[${i}]`,
              'SMOOTH_PRIMITIVE_FORBIDDEN',
              `Smooth primitive "${b.geometryPrimitives[i]}" is forbidden; use stepped micro-voxel geometry`
            );
          }
        }
      }
    }
  }

  // Mandatory iconRecipe
  errors.push(...validateIconRecipe(entry.iconRecipe, `${path}.iconRecipe`).errors);
  if (isPlainObject(entry.iconRecipe) && entry.iconRecipe.assetId !== entry.id) {
    pushError(
      errors,
      `${path}.iconRecipe.assetId`,
      'ICON_RECIPE_ASSET_MISMATCH',
      `iconRecipe.assetId (${JSON.stringify(entry.iconRecipe.assetId)}) must match entry.id (${JSON.stringify(entry.id)})`
    );
  }

  // Category-specific metadata gates
  if (entry.category === 'garment') {
    if (!isPlainObject(entry.garmentMeta)) {
      pushError(errors, `${path}.garmentMeta`, 'MISSING_GARMENT_META', 'Garment entries require garmentMeta');
    } else {
      const g = entry.garmentMeta;
      if (!FASHION_SLOTS.includes(g.slot)) {
        pushError(errors, `${path}.garmentMeta.slot`, 'INVALID_FASHION_SLOT', 'Invalid garment fashion slot');
      }
      if (![1, 2, 3, 4].includes(g.shellLayer)) {
        pushError(
          errors,
          `${path}.garmentMeta.shellLayer`,
          'INVALID_SHELL_LAYER',
          'garmentMeta.shellLayer must be 1, 2, 3, or 4'
        );
      }
      if (!isFiniteNumber(g.shellOffsetMeters) || g.shellOffsetMeters <= 0 || g.shellOffsetMeters > 0.12) {
        pushError(
          errors,
          `${path}.garmentMeta.shellOffsetMeters`,
          'INVALID_SHELL_OFFSET',
          'garmentMeta.shellOffsetMeters must be in (0, 0.12] meters'
        );
      }
      if (!Array.isArray(g.bodyMask) || !g.bodyMask.every((r) => BODY_REGIONS.includes(r))) {
        pushError(
          errors,
          `${path}.garmentMeta.bodyMask`,
          'INVALID_BODY_MASK',
          'garmentMeta.bodyMask must be an array of canonical BodyRegionId values'
        );
      }
      if (!Array.isArray(g.requiredBones) || g.requiredBones.length === 0) {
        pushError(
          errors,
          `${path}.garmentMeta.requiredBones`,
          'MISSING_REQUIRED_BONES',
          'garmentMeta.requiredBones must be a non-empty array'
        );
      }
      errors.push(...validateIconRecipe(g.iconRecipe, `${path}.garmentMeta.iconRecipe`).errors);
    }
  }

  if (entry.category === 'furnishing') {
    if (!isPlainObject(entry.furnishingMeta)) {
      pushError(
        errors,
        `${path}.furnishingMeta`,
        'MISSING_FURNISHING_META',
        'Furnishing entries require furnishingMeta'
      );
    } else {
      const f = entry.furnishingMeta;
      if (!FURNISHING_SLOT_TYPES.includes(f.functionalSlotType)) {
        pushError(
          errors,
          `${path}.furnishingMeta.functionalSlotType`,
          'INVALID_FURNISHING_SLOT',
          'functionalSlotType must match PlaceableInteriorFurnishingBase slot types'
        );
      }
      if (!isPositiveInteger(f.footprintW) || !isPositiveInteger(f.footprintD)) {
        pushError(
          errors,
          `${path}.furnishingMeta.footprint`,
          'INVALID_FOOTPRINT',
          'footprintW and footprintD must be positive integers'
        );
      }
      if (!isFiniteNumber(f.heightM) || f.heightM <= 0) {
        pushError(errors, `${path}.furnishingMeta.heightM`, 'INVALID_HEIGHT', 'heightM must be > 0');
      }
      if (!Array.isArray(f.interactionSockets)) {
        pushError(
          errors,
          `${path}.furnishingMeta.interactionSockets`,
          'MISSING_INTERACTION_SOCKETS',
          'furnishingMeta.interactionSockets array is required'
        );
      } else if (
        INTERACTIVE_FURNISHING_SLOTS.includes(f.functionalSlotType) &&
        f.interactionSockets.length === 0
      ) {
        pushError(
          errors,
          `${path}.furnishingMeta.interactionSockets`,
          'EMPTY_INTERACTION_SOCKETS',
          `Interactive furnishing slot "${f.functionalSlotType}" requires at least one InteractionSocket`
        );
      }
    }
  }

  if (entry.category === 'building' || entry.category === 'complex') {
    if (!isPlainObject(entry.buildingMeta)) {
      pushError(
        errors,
        `${path}.buildingMeta`,
        'MISSING_BUILDING_META',
        'Building/complex entries require buildingMeta'
      );
    } else {
      const bm = entry.buildingMeta;
      if (!isPositiveInteger(bm.stories)) {
        pushError(errors, `${path}.buildingMeta.stories`, 'INVALID_STORIES', 'stories must be an integer >= 1');
      }
      if (!isFiniteNumber(bm.doorClearWidthM) || bm.doorClearWidthM < 0.95) {
        pushError(
          errors,
          `${path}.buildingMeta.doorClearWidthM`,
          'DOOR_TOO_NARROW',
          'Standard building doorway clear width must be >= 0.95m'
        );
      }
      if (!Array.isArray(bm.floors) || bm.floors.length === 0) {
        pushError(
          errors,
          `${path}.buildingMeta.floors`,
          'MISSING_BUILDING_FLOORS',
          'buildingMeta.floors must declare at least one walkable SurfaceSpan'
        );
      }
      if (bm.zeroFloatingVoxelsVerified !== true) {
        pushError(
          errors,
          `${path}.buildingMeta.zeroFloatingVoxelsVerified`,
          'FLOATING_VOXELS_UNVERIFIED',
          'buildingMeta.zeroFloatingVoxelsVerified must be true'
        );
      }
    }
  }

  if (entry.category === 'creature' || entry.category === 'fauna' || entry.category === 'pet') {
    if (!isPlainObject(entry.creatureMeta)) {
      pushError(
        errors,
        `${path}.creatureMeta`,
        'MISSING_CREATURE_META',
        'Creature/fauna/pet entries require creatureMeta'
      );
    } else {
      const cm = entry.creatureMeta;
      if (!isNonEmptyString(cm.rigCategory)) {
        pushError(errors, `${path}.creatureMeta.rigCategory`, 'MISSING_FIELD', 'rigCategory is required');
      }
      if (!isFiniteNumber(cm.voxelSizeMeters) || cm.voxelSizeMeters <= 0) {
        pushError(
          errors,
          `${path}.creatureMeta.voxelSizeMeters`,
          'INVALID_VOXEL_SIZE',
          'creatureMeta.voxelSizeMeters must be positive'
        );
      }
      if (entry.category === 'fauna' && cm.plainNamingVerified !== true) {
        pushError(
          errors,
          `${path}.creatureMeta.plainNamingVerified`,
          'PLAIN_NAMING_UNVERIFIED',
          'Natural fauna entries must pass the plain naming gate (plainNamingVerified === true)'
        );
      }
    }
  }

  // Deep hygiene and no-smooth-primitive scans across the entire entry
  errors.push(...validateTextHygiene(entry, path).errors);
  errors.push(...validateNoSmoothPrimitives(entry, path).errors);

  return makeResult(errors);
}

/**
 * Validates a Track C LazyAssetPack descriptor and every AssetEntryDescriptor inside it.
 */
export function validateAssetPackDescriptor(pack) {
  const errors = [];
  if (!isPlainObject(pack)) {
    pushError(errors, 'assetPack', 'INVALID_ASSET_PACK', 'AssetPackDescriptor must be a plain object');
    return makeResult(errors);
  }

  errors.push(...validateContractVersion(pack.contractVersion, CONTRACT_COMPATIBLE_RANGE, 'contractVersion').errors);

  if (!isNonEmptyString(pack.packId) || !SLUG_PATTERN.test(pack.packId)) {
    pushError(errors, 'packId', 'INVALID_PACK_ID', 'packId must be a valid lowercase slug');
  }
  if (!isNonEmptyString(pack.packVersion)) {
    pushError(errors, 'packVersion', 'MISSING_PACK_VERSION', 'packVersion must be a non-empty string');
  }
  if (!ASSET_PACK_DOMAINS.includes(pack.domain)) {
    pushError(errors, 'domain', 'INVALID_PACK_DOMAIN', `Unknown pack domain ${JSON.stringify(pack.domain)}`);
  }
  if (pack.lazyLoadable !== true) {
    pushError(
      errors,
      'lazyLoadable',
      'LAZY_LOAD_REQUIRED',
      'Track C asset packs must declare lazyLoadable === true'
    );
  }
  if (pack.units !== undefined) {
    if (typeof pack.units === 'string') {
      if (pack.units !== CANONICAL_UNITS.length) {
        pushError(
          errors,
          'units',
          'INVALID_LENGTH_UNIT',
          `Pack units must be "${CANONICAL_UNITS.length}", received ${JSON.stringify(pack.units)}`
        );
      }
    } else {
      errors.push(...validateUnits(pack.units, 'units').errors);
    }
  }
  if (pack.upAxis !== undefined && pack.upAxis !== CANONICAL_COORDINATES.up) {
    pushError(
      errors,
      'upAxis',
      'INVALID_UP_AXIS',
      `Pack upAxis must be "${CANONICAL_COORDINATES.up}", received ${JSON.stringify(pack.upAxis)}`
    );
  }
  if (pack.forwardAxis !== undefined && pack.forwardAxis !== CANONICAL_COORDINATES.characterForward) {
    pushError(
      errors,
      'forwardAxis',
      'INVALID_FORWARD_AXIS',
      `Pack forwardAxis must be "${CANONICAL_COORDINATES.characterForward}", received ${JSON.stringify(pack.forwardAxis)}`
    );
  }
  if (
    !Array.isArray(pack.baseClassesUsed) ||
    pack.baseClassesUsed.length === 0 ||
    !pack.baseClassesUsed.every((cls) => POLYMORPHIC_BASE_CLASSES.includes(cls))
  ) {
    pushError(
      errors,
      'baseClassesUsed',
      'INVALID_BASE_CLASSES',
      'baseClassesUsed must be a non-empty array of canonical PolymorphicBaseClasses'
    );
  }

  if (!Array.isArray(pack.entries) || pack.entries.length === 0) {
    pushError(errors, 'entries', 'EMPTY_PACK_ENTRIES', 'Asset pack must contain at least one entry');
  } else {
    const seenIds = new Set();
    for (let i = 0; i < pack.entries.length; i += 1) {
      const entry = pack.entries[i];
      const entryPath = `entries[${i}]`;
      errors.push(...validateAssetEntryDescriptor(entry, entryPath).errors);
      if (isPlainObject(entry)) {
        if (typeof entry.id === 'string') {
          if (seenIds.has(entry.id)) {
            pushError(errors, `${entryPath}.id`, 'DUPLICATE_ASSET_ID', `Duplicate asset id "${entry.id}" in pack`);
          }
          seenIds.add(entry.id);
        }
        if (entry.domain !== pack.domain) {
          pushError(
            errors,
            `${entryPath}.domain`,
            'DOMAIN_MISMATCH',
            `Entry domain "${entry.domain}" does not match pack domain "${pack.domain}"`
          );
        }
        if (
          Array.isArray(pack.baseClassesUsed) &&
          typeof entry.baseClass === 'string' &&
          !pack.baseClassesUsed.includes(entry.baseClass)
        ) {
          pushError(
            errors,
            `${entryPath}.baseClass`,
            'UNDECLARED_BASE_CLASS',
            `Entry baseClass "${entry.baseClass}" must be listed in pack.baseClassesUsed`
          );
        }
      }
    }
  }

  errors.push(...validateTextHygiene({ packId: pack.packId, packVersion: pack.packVersion }, 'pack').errors);
  return makeResult(errors);
}

/**
 * Validates contract-lock.json structure and optionally verifies actual SHA-256 digests
 * computed by a Node caller.
 */
export function validateContractLock(lock, actualFileDigests = null) {
  const errors = [];
  if (!isPlainObject(lock)) {
    pushError(errors, 'contractLock', 'INVALID_CONTRACT_LOCK', 'contract-lock.json must be a plain object');
    return makeResult(errors);
  }

  errors.push(...validateContractVersion(lock.contractVersion, CONTRACT_COMPATIBLE_RANGE, 'contractVersion').errors);
  errors.push(...validateUnits(lock.units, 'units').errors);
  errors.push(...validateCoordinates(lock.coordinates, 'coordinates').errors);

  if (!isPlainObject(lock.compatibleRange)) {
    pushError(errors, 'compatibleRange', 'MISSING_COMPATIBLE_RANGE', 'compatibleRange is required');
  } else if (
    !isPositiveInteger(lock.compatibleRange.min) ||
    !isPositiveInteger(lock.compatibleRange.max) ||
    lock.compatibleRange.min > lock.compatibleRange.max
  ) {
    pushError(errors, 'compatibleRange', 'INVALID_COMPATIBLE_RANGE', 'compatibleRange must satisfy 1 <= min <= max');
  }

  if (!isPlainObject(lock.stateOwnership)) {
    pushError(errors, 'stateOwnership', 'MISSING_STATE_OWNERSHIP', 'stateOwnership map is required');
  } else {
    for (const [domain, owner] of Object.entries(CANONICAL_STATE_OWNERSHIP)) {
      if (lock.stateOwnership[domain] !== owner) {
        pushError(
          errors,
          `stateOwnership.${domain}`,
          'STATE_OWNERSHIP_DRIFT',
          `Expected stateOwnership.${domain} to be "${owner}", received ${JSON.stringify(lock.stateOwnership[domain])}`
        );
      }
    }
  }

  if (!isPlainObject(lock.assetBudgets)) {
    pushError(errors, 'assetBudgets', 'MISSING_ASSET_BUDGETS', 'assetBudgets map is required');
  } else {
    for (const [cat, expected] of Object.entries(ASSET_BUDGETS)) {
      const actual = lock.assetBudgets[cat];
      if (
        !isPlainObject(actual) ||
        actual.maxPrimitives !== expected.maxPrimitives ||
        actual.maxVertices !== expected.maxVertices ||
        actual.maxDrawCalls !== expected.maxDrawCalls
      ) {
        pushError(
          errors,
          `assetBudgets.${cat}`,
          'ASSET_BUDGET_DRIFT',
          `assetBudgets.${cat} must match canonical budget (${JSON.stringify(expected)})`
        );
      }
    }
  }

  if (!isPlainObject(lock.files) || Object.keys(lock.files).length === 0) {
    pushError(errors, 'files', 'MISSING_LOCK_FILES', 'files digest map must be non-empty');
  } else {
    for (const [filename, meta] of Object.entries(lock.files)) {
      if (!isPlainObject(meta) || !SHA256_HEX_PATTERN.test(meta.sha256 || '')) {
        pushError(errors, `files.${filename}`, 'INVALID_SHA256', `Invalid sha256 digest for ${filename}`);
      }
      if (!isNonNegativeInteger(meta?.bytes)) {
        pushError(errors, `files.${filename}.bytes`, 'INVALID_BYTE_COUNT', `Invalid byte length for ${filename}`);
      }
    }

    if (actualFileDigests && isPlainObject(actualFileDigests)) {
      const lockNames = new Set(Object.keys(lock.files));
      const actualNames = new Set(Object.keys(actualFileDigests));
      for (const name of lockNames) {
        if (!actualNames.has(name)) {
          pushError(errors, `files.${name}`, 'MISSING_CONTRACT_FILE', `Locked file ${name} is missing on disk`);
        } else if (lock.files[name]?.sha256 !== actualFileDigests[name]) {
          pushError(
            errors,
            `files.${name}`,
            'SHA256_MISMATCH',
            `SHA-256 mismatch for ${name}: locked ${lock.files[name]?.sha256} !== actual ${actualFileDigests[name]}`
          );
        }
      }
      for (const name of actualNames) {
        if (!lockNames.has(name)) {
          pushError(
            errors,
            `files.${name}`,
            'UNTRACKED_CONTRACT_FILE',
            `Contract file ${name} on disk is missing from contract-lock.json`
          );
        }
      }
    }
  }

  return makeResult(errors);
}
