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

  if (envelope.profileId !== undefined) {
    errors.push(...validateIdentityId(envelope.profileId, 'profile', 'profileId').errors);
  }
  if (envelope.passportRef !== undefined) {
    checkSaveSliceRef(envelope.passportRef, 'passport', 'passportRef', errors);
  }
  if (envelope.worldInstanceRef !== undefined) {
    checkSaveSliceRef(envelope.worldInstanceRef, 'world', 'worldInstanceRef', errors);
  }
  if (envelope.dualSliceVersion !== undefined && envelope.dualSliceVersion !== 1) {
    pushError(
      errors,
      'dualSliceVersion',
      'INVALID_DUAL_SLICE_VERSION',
      'SaveEnvelope.dualSliceVersion must be 1 when specified'
    );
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

  if (entry.discoveryMeta !== undefined) {
    errors.push(...validateAssetDiscoveryMeta(entry.discoveryMeta, `${path}.discoveryMeta`).errors);
  }
  if (entry.hubPlazaMeta !== undefined) {
    checkHubPlazaAssetMeta(entry.hubPlazaMeta, `${path}.hubPlazaMeta`, errors);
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

/* ============================================================================
 * Wave 8 Pre-B6 Additive Constants & Runtime Validators (A-P01 ~ A-P08)
 * Contract Version remains 1 (100% backward-compatible additive surface).
 * ========================================================================== */

export const IDENTITY_ID_PREFIXES = Object.freeze({
  profile: 'prof_',
  passport: 'pass_',
  world: 'world_',
  campaign: 'camp_',
  room: 'room_',
  peer: 'peer_',
  actor: 'actor_',
  itemInstance: 'inst_',
  encounter: 'enc_',
  plot: 'plot_',
  blueprint: 'bp_',
});

export const WORLD_MODES = Object.freeze(['free_random', 'official_standard']);

export const ECONOMY_TRUST_CIRCLES = Object.freeze(['single_or_friends', 'verified_season']);

export const PASSPORT_TRUST_DOMAINS = Object.freeze(['personal', 'season']);

export const PASSPORT_TRAVEL_STATES = Object.freeze([
  'at_home',
  'traveling',
  'recovery_pending',
]);

export const REWARD_CATEGORIES = Object.freeze([
  'weapon',
  'armor_relic',
  'skill_art',
  'rare_affix',
  'title',
  'signature_appearance',
  'life_masterwork',
]);

export const REWARD_GRANT_SCOPES = Object.freeze([
  'per_player',
  'world_unique',
  'shared_witness',
]);

export const REWARD_BINDING_POLICIES = Object.freeze([
  'tradable',
  'bind_on_equip',
  'bind_on_learn',
  'bind_on_acquire',
  'world_bound',
]);

export const ITEM_LIFECYCLE_STATES = Object.freeze([
  'OWNED',
  'TRADE_LOCKED',
  'ESCROWED',
  'TRANSFERRED',
  'CONSUMED',
  'BOUND',
]);

export const ITEM_QUALITIES = Object.freeze([
  'worn',
  'common',
  'fine',
  'superior',
  'masterwork',
  'heirloom',
]);

export const PROVENANCE_CLASSES = Object.freeze([
  'mundane',
  'crafted_signed',
  'regional_notable',
  'world_unique',
  'lineage_descendant',
  'season_verified',
]);

export const PROVENANCE_TRUST_DOMAINS = Object.freeze(['personal', 'friends', 'verified']);

export const FORTUNE_OMEN_BANDS = Object.freeze([
  'obscured',
  'still_waters',
  'faint_glimmer',
  'gathering_tide',
  'rare_alignment',
]);

export const HUB_TIERS = Object.freeze(['grand_freeport', 'grand_capital_plaza']);

export const CANONICAL_FIXED_HUB_IDS = Object.freeze([
  'capital_morningstar_dawncrest',
  'capital_emeraldbough_whitebirch',
  'capital_copperanvil_ironvein',
  'capital_ironthorn_frostgate',
  'enclave_caravan_greysail_cove_port',
]);

export const HUB_DISTRICT_ROLES = Object.freeze([
  'ceremonial_plaza',
  'grand_guild_hall',
  'auction_exchange',
  'deepwell_gatehouse',
  'harbor_quays',
  'artisan_promenade',
  'tavern_terrace',
  'royal_citadel',
  'embassy_court',
  'caravan_concourse',
]);

export const HUB_SERVICE_KINDS = Object.freeze([
  'guild_reception',
  'auction_house',
  'deepwell_main_entry',
  'estate_visit_gate',
  'banking_escrow',
  'inn_lodging',
  'blacksmith_atelier',
  'tailor_salon',
  'harbor_master',
  'caravan_dispatch',
  'party_recruitment_board',
  'provenance_appraiser',
]);

export const HUB_ARRIVAL_KINDS = Object.freeze([
  'host_return',
  'friend_join',
  'party_rally',
  'homeland_gateway',
  'harbor_disembark',
  'deepwell_ascent',
]);

export const HUB_CONNECTION_PORT_KINDS = Object.freeze([
  'imperial_road',
  'regional_road',
  'harbor_channel',
  'coastal_seam',
  'deepwell_tunnel',
  'airship_mooring',
]);

export const HUB_EXHIBIT_KINDS = Object.freeze([
  'garment_mannequin',
  'relic_pedestal',
  'weapon_rack',
  'estate_showcase_plaque',
  'trophy_arch',
  'shop_signboard',
  'companion_paddock',
]);

export const TERRITORY_PERMISSION_LEVELS = Object.freeze([
  'visit',
  'interact',
  'harvest',
  'build',
  'manage',
]);

export const PLOT_PLACEMENT_KINDS = Object.freeze([
  'building',
  'furnishing',
  'fixture',
  'signage',
  'landscape',
]);

export const HUB_CRAFTSMANSHIP_FLOORS = Object.freeze({
  grand_freeport: Object.freeze({
    minFootprintSpanMeters: 160,
    minDistrictCount: 4,
    minLandmarkCount: 4,
    minInteractiveServiceSockets: 6,
    minExhibitDisplaySockets: 4,
  }),
  grand_capital_plaza: Object.freeze({
    minFootprintSpanMeters: 120,
    minDistrictCount: 3,
    minLandmarkCount: 3,
    minInteractiveServiceSockets: 4,
    minExhibitDisplaySockets: 2,
  }),
});

const IDENTITY_ID_PATTERN = /^[a-z0-9][a-z0-9_.:-]{2,127}$/;
const HASH_DIGEST_PATTERN = /^[a-z0-9][a-z0-9_.:-]{5,127}$/i;
const SHORT_SEED_DIGEST_PATTERN = /^[a-f0-9]{4,16}$/i;
const FORBIDDEN_DISCOVERY_CORE_FIELDS = Object.freeze([
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
]);
const FORBIDDEN_WORLD_COORD_FIELDS = Object.freeze([
  'worldOrigin',
  'worldPos',
  'worldPosition',
  'worldTransform',
  'worldX',
  'worldY',
  'worldZ',
  'spawnWorldPos',
]);
const FORBIDDEN_BLUEPRINT_LIVE_FIELDS = Object.freeze([
  'inventory',
  'goldGp',
  'gold',
  'crops',
  'cropStates',
  'livestock',
  'livestockStates',
  'residentNpcIds',
  'storageContainerIds',
  'hiredStaff',
  'landDeed',
]);
const CLAIM_BOX_REASONS = Object.freeze([
  'inventory_full',
  'offline_grant',
  'cross_world_settlement',
  'witness_commemorative',
]);
const CLAIM_BOX_STATUSES = Object.freeze(['pending', 'claimed', 'expired']);
const HUB_PROTECTION_KINDS = Object.freeze([
  'no_procedural_overlap',
  'camera_safe_corridor',
  'nav_promenade',
  'ceremonial_plaza',
  'harbor_basin',
]);

function checkSaveSliceRef(ref, expectedKind, path, errors) {
  if (!isPlainObject(ref)) {
    pushError(errors, path, 'INVALID_SLICE_REF', 'SaveSliceRef must be a plain object');
    return;
  }
  errors.push(...validateIdentityId(ref.id, expectedKind, `${path}.id`).errors);
  if (!isNonNegativeInteger(ref.revision)) {
    pushError(errors, `${path}.revision`, 'INVALID_REVISION', 'SaveSliceRef.revision must be a non-negative integer');
  }
  if (!isNonEmptyString(ref.checksum) || !CHECKSUM_PATTERN.test(ref.checksum)) {
    pushError(errors, `${path}.checksum`, 'INVALID_CHECKSUM', 'SaveSliceRef.checksum must be a valid hex digest');
  }
  if (ref.storageFormatVersion !== 1) {
    pushError(
      errors,
      `${path}.storageFormatVersion`,
      'INVALID_STORAGE_FORMAT_VERSION',
      'SaveSliceRef.storageFormatVersion must be 1'
    );
  }
}

function checkHubPlazaAssetMeta(meta, path, errors) {
  if (!isPlainObject(meta)) {
    pushError(errors, path, 'INVALID_HUB_PLAZA_META', 'hubPlazaMeta must be a plain object');
    return;
  }
  if (meta.schemaVersion !== 1) {
    pushError(errors, `${path}.schemaVersion`, 'INVALID_SCHEMA_VERSION', 'hubPlazaMeta.schemaVersion must be 1');
  }
  if (!isNonEmptyString(meta.hubId) || !SLUG_PATTERN.test(meta.hubId)) {
    pushError(errors, `${path}.hubId`, 'INVALID_HUB_ID', 'hubPlazaMeta.hubId must be a valid slug');
  }
  if (!HUB_TIERS.includes(meta.hubTier)) {
    pushError(errors, `${path}.hubTier`, 'INVALID_HUB_TIER', `hubTier must be one of ${HUB_TIERS.join(', ')}`);
  }
  if (!isPositiveInteger(meta.topologyVersion)) {
    pushError(
      errors,
      `${path}.topologyVersion`,
      'INVALID_TOPOLOGY_VERSION',
      'hubPlazaMeta.topologyVersion must be a positive integer'
    );
  }
  if (!isPositiveInteger(meta.districtCount)) {
    pushError(
      errors,
      `${path}.districtCount`,
      'INVALID_DISTRICT_COUNT',
      'hubPlazaMeta.districtCount must be a positive integer'
    );
  }
  checkHubCraftsmanshipBudget(meta.craftsmanshipBudget, meta.hubTier, `${path}.craftsmanshipBudget`, errors);
  if (meta.anchorSpec !== undefined) {
    errors.push(...validateHubAnchor(meta.anchorSpec, `${path}.anchorSpec`).errors);
  }
  for (const listKey of [
    'serviceSocketIds',
    'arrivalSocketIds',
    'connectionPortIds',
    'exhibitDisplaySocketIds',
  ]) {
    if (!Array.isArray(meta[listKey]) || !meta[listKey].every((v) => isNonEmptyString(v))) {
      pushError(errors, `${path}.${listKey}`, 'INVALID_SOCKET_LIST', `${listKey} must be an array of non-empty strings`);
    }
  }
  if (meta.cameraSafeZonesVerified !== true) {
    pushError(
      errors,
      `${path}.cameraSafeZonesVerified`,
      'CAMERA_SAFE_ZONES_UNVERIFIED',
      'hubPlazaMeta.cameraSafeZonesVerified must be true'
    );
  }
}

function checkHubCraftsmanshipBudget(budget, expectedTier, path, errors) {
  if (!isPlainObject(budget)) {
    pushError(errors, path, 'MISSING_CRAFTSMANSHIP_BUDGET', 'HubCraftsmanshipBudget object is required');
    return null;
  }
  if (!HUB_TIERS.includes(budget.tier)) {
    pushError(errors, `${path}.tier`, 'INVALID_HUB_TIER', `budget.tier must be one of ${HUB_TIERS.join(', ')}`);
    return null;
  }
  if (expectedTier && HUB_TIERS.includes(expectedTier) && budget.tier !== expectedTier) {
    pushError(
      errors,
      `${path}.tier`,
      'HUB_TIER_MISMATCH',
      `craftsmanshipBudget.tier (${budget.tier}) must match hubTier (${expectedTier})`
    );
  }
  const floor = HUB_CRAFTSMANSHIP_FLOORS[budget.tier];
  if (!isFiniteNumber(budget.minFootprintSpanMeters) || budget.minFootprintSpanMeters < floor.minFootprintSpanMeters) {
    pushError(
      errors,
      `${path}.minFootprintSpanMeters`,
      'HUB_PLACEHOLDER_SCALE_REJECTED',
      `minFootprintSpanMeters must be >= ${floor.minFootprintSpanMeters}m for ${budget.tier}`
    );
  }
  if (!isPositiveInteger(budget.minDistrictCount) || budget.minDistrictCount < floor.minDistrictCount) {
    pushError(
      errors,
      `${path}.minDistrictCount`,
      'HUB_PLACEHOLDER_SCALE_REJECTED',
      `minDistrictCount must be >= ${floor.minDistrictCount} for ${budget.tier}`
    );
  }
  if (!isPositiveInteger(budget.minLandmarkCount) || budget.minLandmarkCount < floor.minLandmarkCount) {
    pushError(
      errors,
      `${path}.minLandmarkCount`,
      'HUB_PLACEHOLDER_SCALE_REJECTED',
      `minLandmarkCount must be >= ${floor.minLandmarkCount} for ${budget.tier}`
    );
  }
  if (
    !isPositiveInteger(budget.minInteractiveServiceSockets) ||
    budget.minInteractiveServiceSockets < floor.minInteractiveServiceSockets
  ) {
    pushError(
      errors,
      `${path}.minInteractiveServiceSockets`,
      'HUB_PLACEHOLDER_SCALE_REJECTED',
      `minInteractiveServiceSockets must be >= ${floor.minInteractiveServiceSockets} for ${budget.tier}`
    );
  }
  if (
    !isPositiveInteger(budget.minExhibitDisplaySockets) ||
    budget.minExhibitDisplaySockets < floor.minExhibitDisplaySockets
  ) {
    pushError(
      errors,
      `${path}.minExhibitDisplaySockets`,
      'HUB_PLACEHOLDER_SCALE_REJECTED',
      `minExhibitDisplaySockets must be >= ${floor.minExhibitDisplaySockets} for ${budget.tier}`
    );
  }
  if (!isFiniteNumber(budget.minAmbientPropDensityPer100Sqm) || budget.minAmbientPropDensityPer100Sqm <= 0) {
    pushError(
      errors,
      `${path}.minAmbientPropDensityPer100Sqm`,
      'INVALID_PROP_DENSITY',
      'minAmbientPropDensityPer100Sqm must be a positive finite number'
    );
  }
  if (typeof budget.requiresMultiStoryInteriors !== 'boolean') {
    pushError(
      errors,
      `${path}.requiresMultiStoryInteriors`,
      'INVALID_BOOLEAN',
      'requiresMultiStoryInteriors must be boolean'
    );
  }
  if (typeof budget.requiresPromenadeLightingAndSignage !== 'boolean') {
    pushError(
      errors,
      `${path}.requiresPromenadeLightingAndSignage`,
      'INVALID_BOOLEAN',
      'requiresPromenadeLightingAndSignage must be boolean'
    );
  }
  if (budget.requiresHandcraftedSilhouettes !== true) {
    pushError(
      errors,
      `${path}.requiresHandcraftedSilhouettes`,
      'HANDCRAFTED_SILHOUETTES_REQUIRED',
      'requiresHandcraftedSilhouettes must be true for grand fixed hubs'
    );
  }
  if (budget.disallowBarePlaceholderGeometry !== true) {
    pushError(
      errors,
      `${path}.disallowBarePlaceholderGeometry`,
      'BARE_PLACEHOLDER_FORBIDDEN',
      'disallowBarePlaceholderGeometry must be true for grand fixed hubs'
    );
  }
  if (budget.voxelStyleVerified !== true) {
    pushError(
      errors,
      `${path}.voxelStyleVerified`,
      'VOXEL_STYLE_UNVERIFIED',
      'voxelStyleVerified must be true'
    );
  }
  if (!isPositiveInteger(budget.maxActiveDrawCallsPerDistrict)) {
    pushError(
      errors,
      `${path}.maxActiveDrawCallsPerDistrict`,
      'INVALID_DRAW_CALL_BUDGET',
      'maxActiveDrawCallsPerDistrict must be a positive integer'
    );
  }
  return budget;
}

function checkPortableItem(item, path, errors) {
  if (!isPlainObject(item)) {
    pushError(errors, path, 'INVALID_PORTABLE_ITEM', 'PortableItem must be a plain object');
    return;
  }
  errors.push(...validateIdentityId(item.instanceId, 'itemInstance', `${path}.instanceId`).errors);
  if (!isNonEmptyString(item.definitionId)) {
    pushError(errors, `${path}.definitionId`, 'MISSING_FIELD', 'PortableItem.definitionId is required');
  }
  if (!isPositiveInteger(item.quantity)) {
    pushError(errors, `${path}.quantity`, 'INVALID_QUANTITY', 'PortableItem.quantity must be a positive integer');
  }
  if (item.durability !== undefined && (!isFiniteNumber(item.durability) || item.durability < 0)) {
    pushError(errors, `${path}.durability`, 'INVALID_DURABILITY', 'PortableItem.durability must be >= 0');
  }
  if (item.maxDurability !== undefined && (!isFiniteNumber(item.maxDurability) || item.maxDurability <= 0)) {
    pushError(errors, `${path}.maxDurability`, 'INVALID_MAX_DURABILITY', 'PortableItem.maxDurability must be > 0');
  }
  if (!REWARD_BINDING_POLICIES.includes(item.binding)) {
    pushError(
      errors,
      `${path}.binding`,
      'INVALID_BINDING_POLICY',
      `PortableItem.binding must be one of ${REWARD_BINDING_POLICIES.join(', ')}`
    );
  }
  if (!ITEM_LIFECYCLE_STATES.includes(item.lifecycleState)) {
    pushError(
      errors,
      `${path}.lifecycleState`,
      'INVALID_LIFECYCLE_STATE',
      `PortableItem.lifecycleState must be one of ${ITEM_LIFECYCLE_STATES.join(', ')}`
    );
  }
  if (!PROVENANCE_TRUST_DOMAINS.includes(item.originTrustDomain)) {
    pushError(
      errors,
      `${path}.originTrustDomain`,
      'INVALID_TRUST_DOMAIN',
      `PortableItem.originTrustDomain must be one of ${PROVENANCE_TRUST_DOMAINS.join(', ')}`
    );
  }
  if (item.provenance !== undefined) {
    errors.push(...validateProvenanceStamp(item.provenance, `${path}.provenance`).errors);
  }
}

/**
 * Validates a permanent or session-scoped decoupled identity identifier
 * against canonical prefix and syntax rules (A-P01).
 */
export function validateIdentityId(id, kind = null, path = 'id') {
  const errors = [];
  if (!isNonEmptyString(id)) {
    pushError(errors, path, 'INVALID_IDENTITY_ID', 'Identity id must be a non-empty string');
    return makeResult(errors);
  }
  if (id.includes('..') || id.includes('/') || id.includes('\\') || /\s/.test(id)) {
    pushError(
      errors,
      path,
      'INVALID_IDENTITY_ID',
      'Identity id must not contain whitespace or path traversal sequences'
    );
    return makeResult(errors);
  }
  if (!IDENTITY_ID_PATTERN.test(id)) {
    pushError(
      errors,
      path,
      'INVALID_IDENTITY_ID',
      `Identity id ${JSON.stringify(id)} must match lowercase canonical identifier format`
    );
    return makeResult(errors);
  }
  errors.push(...validateTextHygiene(id, path).errors);

  if (kind !== null && kind !== undefined) {
    if (!Object.prototype.hasOwnProperty.call(IDENTITY_ID_PREFIXES, kind)) {
      pushError(
        errors,
        path,
        'UNKNOWN_IDENTITY_KIND',
        `Unknown identity kind ${JSON.stringify(kind)}; expected one of ${Object.keys(IDENTITY_ID_PREFIXES).join(', ')}`
      );
      return makeResult(errors);
    }
    const prefix = IDENTITY_ID_PREFIXES[kind];
    if (!id.startsWith(prefix) || id.length < prefix.length + 2) {
      pushError(
        errors,
        path,
        'IDENTITY_PREFIX_MISMATCH',
        `Identity of kind "${kind}" must start with "${prefix}" followed by at least 2 characters`
      );
    }
  } else {
    const matchedPrefix = Object.values(IDENTITY_ID_PREFIXES).find((p) => id.startsWith(p));
    if (!matchedPrefix || id.length < matchedPrefix.length + 2) {
      pushError(
        errors,
        path,
        'MISSING_IDENTITY_PREFIX',
        `Identity id ${JSON.stringify(id)} must begin with a canonical decoupled prefix`
      );
    }
  }

  return makeResult(errors);
}

/**
 * Validates a multi-character PlayerProfileManifest (A-P01 / A-P02).
 */
export function validatePlayerProfileManifest(manifest, path = 'profileManifest') {
  const errors = [];
  if (!isPlainObject(manifest)) {
    pushError(errors, path, 'INVALID_PROFILE_MANIFEST', 'PlayerProfileManifest must be a plain object');
    return makeResult(errors);
  }
  if (manifest.version !== 1) {
    pushError(errors, `${path}.version`, 'INVALID_MANIFEST_VERSION', 'PlayerProfileManifest.version must be 1');
  }
  errors.push(...validateIdentityId(manifest.profileId, 'profile', `${path}.profileId`).errors);
  if (!isNonEmptyString(manifest.displayName)) {
    pushError(errors, `${path}.displayName`, 'MISSING_FIELD', 'PlayerProfileManifest.displayName is required');
  }
  for (const tsField of ['createdAtUtc', 'updatedAtUtc']) {
    if (!isNonEmptyString(manifest[tsField]) || Number.isNaN(Date.parse(manifest[tsField]))) {
      pushError(errors, `${path}.${tsField}`, 'INVALID_TIMESTAMP', `${tsField} must be a valid ISO-8601 UTC string`);
    }
  }
  if (!isNonNegativeInteger(manifest.schemaRevision)) {
    pushError(errors, `${path}.schemaRevision`, 'INVALID_REVISION', 'schemaRevision must be a non-negative integer');
  }

  const passportSet = new Set();
  if (!Array.isArray(manifest.passportIds)) {
    pushError(errors, `${path}.passportIds`, 'INVALID_PASSPORT_LIST', 'passportIds must be an array');
  } else {
    for (let i = 0; i < manifest.passportIds.length; i += 1) {
      const pid = manifest.passportIds[i];
      errors.push(...validateIdentityId(pid, 'passport', `${path}.passportIds[${i}]`).errors);
      if (typeof pid === 'string') {
        if (passportSet.has(pid)) {
          pushError(errors, `${path}.passportIds[${i}]`, 'DUPLICATE_PASSPORT_ID', `Duplicate passportId "${pid}"`);
        }
        passportSet.add(pid);
      }
    }
  }

  if (manifest.activePassportId !== null) {
    errors.push(...validateIdentityId(manifest.activePassportId, 'passport', `${path}.activePassportId`).errors);
    if (typeof manifest.activePassportId === 'string' && passportSet.size > 0 && !passportSet.has(manifest.activePassportId)) {
      pushError(
        errors,
        `${path}.activePassportId`,
        'ACTIVE_PASSPORT_NOT_REGISTERED',
        'activePassportId must be listed in passportIds'
      );
    }
  }

  const worldSet = new Set();
  if (!Array.isArray(manifest.worldIds)) {
    pushError(errors, `${path}.worldIds`, 'INVALID_WORLD_LIST', 'worldIds must be an array');
  } else {
    for (let i = 0; i < manifest.worldIds.length; i += 1) {
      const wid = manifest.worldIds[i];
      errors.push(...validateIdentityId(wid, 'world', `${path}.worldIds[${i}]`).errors);
      if (typeof wid === 'string') {
        if (worldSet.has(wid)) {
          pushError(errors, `${path}.worldIds[${i}]`, 'DUPLICATE_WORLD_ID', `Duplicate worldId "${wid}"`);
        }
        worldSet.add(wid);
      }
    }
  }

  if (!isPlainObject(manifest.discoveryCodex)) {
    pushError(errors, `${path}.discoveryCodex`, 'MISSING_DISCOVERY_CODEX', 'discoveryCodex summary is required');
  } else {
    const c = manifest.discoveryCodex;
    if (c.schemaVersion !== 1) {
      pushError(errors, `${path}.discoveryCodex.schemaVersion`, 'INVALID_CODEX_SCHEMA', 'discoveryCodex.schemaVersion must be 1');
    }
    for (const arrKey of [
      'discoveredEncounterFamilyIds',
      'discoveredRewardDefinitionIds',
      'discoveredBiomeIds',
      'discoveredRecipeIds',
      'discoveredCreatureFamilyIds',
      'visitedWorldSeedDigests',
    ]) {
      if (!Array.isArray(c[arrKey]) || !c[arrKey].every((v) => isNonEmptyString(v))) {
        pushError(
          errors,
          `${path}.discoveryCodex.${arrKey}`,
          'INVALID_STRING_ARRAY',
          `discoveryCodex.${arrKey} must be an array of non-empty strings`
        );
      }
    }
    if (!isNonNegativeInteger(c.totalDiscoveries)) {
      pushError(
        errors,
        `${path}.discoveryCodex.totalDiscoveries`,
        'INVALID_COUNT',
        'discoveryCodex.totalDiscoveries must be a non-negative integer'
      );
    }
    if (!isNonEmptyString(c.updatedAtUtc) || Number.isNaN(Date.parse(c.updatedAtUtc))) {
      pushError(
        errors,
        `${path}.discoveryCodex.updatedAtUtc`,
        'INVALID_TIMESTAMP',
        'discoveryCodex.updatedAtUtc must be a valid ISO-8601 UTC timestamp'
      );
    }
  }

  if (manifest.heirloomStash !== undefined) {
    const s = manifest.heirloomStash;
    if (!isPlainObject(s)) {
      pushError(errors, `${path}.heirloomStash`, 'INVALID_HEIRLOOM_STASH', 'heirloomStash must be a plain object');
    } else {
      if (!isNonEmptyString(s.stashId)) {
        pushError(errors, `${path}.heirloomStash.stashId`, 'MISSING_FIELD', 'heirloomStash.stashId is required');
      }
      if (!isPositiveInteger(s.capacity)) {
        pushError(errors, `${path}.heirloomStash.capacity`, 'INVALID_CAPACITY', 'heirloomStash.capacity must be >= 1');
      }
      if (!isNonNegativeInteger(s.revision)) {
        pushError(errors, `${path}.heirloomStash.revision`, 'INVALID_REVISION', 'heirloomStash.revision must be >= 0');
      }
      if (!Array.isArray(s.items)) {
        pushError(errors, `${path}.heirloomStash.items`, 'INVALID_ITEMS', 'heirloomStash.items must be an array');
      } else {
        const seen = new Set();
        for (let i = 0; i < s.items.length; i += 1) {
          checkPortableItem(s.items[i], `${path}.heirloomStash.items[${i}]`, errors);
          const iid = s.items[i]?.instanceId;
          if (typeof iid === 'string') {
            if (seen.has(iid)) {
              pushError(
                errors,
                `${path}.heirloomStash.items[${i}].instanceId`,
                'DUPLICATE_ITEM_INSTANCE_ID',
                `Duplicate item instanceId "${iid}" in heirloomStash`
              );
            }
            seen.add(iid);
          }
        }
      }
    }
  }

  errors.push(...validateTextHygiene(manifest, path).errors);
  scanForNonSerializableLeaks(manifest, path, errors);
  return makeResult(errors);
}

/**
 * Validates a permanent portable CharacterPassport including unique inventory
 * instances, instance-keyed equipped slots, claimBox, packed blueprints, and
 * strictly internal HiddenFortuneVector tagging (A-P01 / A-P02).
 */
export function validateCharacterPassport(passport, path = 'passport') {
  const errors = [];
  if (!isPlainObject(passport)) {
    pushError(errors, path, 'INVALID_PASSPORT', 'CharacterPassport must be a plain object');
    return makeResult(errors);
  }

  if (passport.version !== 1) {
    pushError(errors, `${path}.version`, 'INVALID_PASSPORT_VERSION', 'CharacterPassport.version must be 1');
  }
  errors.push(...validateIdentityId(passport.passportId, 'passport', `${path}.passportId`).errors);
  errors.push(...validateIdentityId(passport.profileId, 'profile', `${path}.profileId`).errors);
  if (!isNonNegativeInteger(passport.revision)) {
    pushError(errors, `${path}.revision`, 'INVALID_REVISION', 'CharacterPassport.revision must be a non-negative integer');
  }
  for (const tsField of ['createdAtUtc', 'updatedAtUtc']) {
    if (!isNonEmptyString(passport[tsField]) || Number.isNaN(Date.parse(passport[tsField]))) {
      pushError(errors, `${path}.${tsField}`, 'INVALID_TIMESTAMP', `${tsField} must be a valid ISO-8601 UTC timestamp`);
    }
  }

  // Identity
  if (!isPlainObject(passport.identity)) {
    pushError(errors, `${path}.identity`, 'MISSING_IDENTITY', 'CharacterPassport.identity is required');
  } else {
    const id = passport.identity;
    for (const field of ['name', 'raceId', 'cultureId', 'originId']) {
      if (!isNonEmptyString(id[field])) {
        pushError(errors, `${path}.identity.${field}`, 'MISSING_FIELD', `identity.${field} is required`);
      }
    }
    errors.push(...validateBodyProfile(id.bodyProfile, `${path}.identity.bodyProfile`).errors);
    errors.push(...validateAppearanceMorph(id.appearance, `${path}.identity.appearance`).errors);
  }

  // Progression
  if (!isPlainObject(passport.progression)) {
    pushError(errors, `${path}.progression`, 'MISSING_PROGRESSION', 'CharacterPassport.progression is required');
  } else {
    const pr = passport.progression;
    if (!isPositiveInteger(pr.level)) {
      pushError(errors, `${path}.progression.level`, 'INVALID_LEVEL', 'progression.level must be an integer >= 1');
    }
    if (!isFiniteNumber(pr.experience) || pr.experience < 0) {
      pushError(errors, `${path}.progression.experience`, 'INVALID_EXPERIENCE', 'progression.experience must be >= 0');
    }
    if (!isPlainObject(pr.classLevels)) {
      pushError(errors, `${path}.progression.classLevels`, 'INVALID_CLASS_LEVELS', 'progression.classLevels must be a plain object');
    } else {
      for (const [cls, lvl] of Object.entries(pr.classLevels)) {
        if (!isPositiveInteger(lvl)) {
          pushError(
            errors,
            `${path}.progression.classLevels.${cls}`,
            'INVALID_CLASS_LEVEL',
            `classLevels.${cls} must be a positive integer`
          );
        }
      }
    }
    for (const arrField of ['learnedSkillIds', 'recipeIds']) {
      if (!Array.isArray(pr[arrField]) || !pr[arrField].every((v) => isNonEmptyString(v))) {
        pushError(
          errors,
          `${path}.progression.${arrField}`,
          'INVALID_STRING_ARRAY',
          `progression.${arrField} must be an array of non-empty strings`
        );
      }
    }
    if (!Array.isArray(pr.crystalSlots)) {
      pushError(errors, `${path}.progression.crystalSlots`, 'INVALID_CRYSTAL_SLOTS', 'progression.crystalSlots must be an array');
    } else {
      for (let i = 0; i < pr.crystalSlots.length; i += 1) {
        const cs = pr.crystalSlots[i];
        if (
          !isPlainObject(cs) ||
          !isNonEmptyString(cs.slotId) ||
          !isNonEmptyString(cs.crystalId) ||
          !isNonEmptyString(cs.attunedSkillId) ||
          !isPositiveInteger(cs.tier)
        ) {
          pushError(
            errors,
            `${path}.progression.crystalSlots[${i}]`,
            'INVALID_CRYSTAL_SLOT',
            'Each crystalSlot requires slotId, crystalId, attunedSkillId, and positive integer tier'
          );
        }
      }
    }
    if (!Array.isArray(pr.professionProgress)) {
      pushError(
        errors,
        `${path}.progression.professionProgress`,
        'INVALID_PROFESSION_PROGRESS',
        'progression.professionProgress must be an array'
      );
    } else {
      for (let i = 0; i < pr.professionProgress.length; i += 1) {
        const pp = pr.professionProgress[i];
        if (
          !isPlainObject(pp) ||
          !isNonEmptyString(pp.professionId) ||
          !isNonNegativeInteger(pp.rank) ||
          !isFiniteNumber(pp.experience) ||
          pp.experience < 0
        ) {
          pushError(
            errors,
            `${path}.progression.professionProgress[${i}]`,
            'INVALID_PROFESSION_ENTRY',
            'Each professionProgress entry requires professionId, non-negative rank, and experience >= 0'
          );
        }
      }
    }
    if (!Array.isArray(pr.blueprintIds)) {
      pushError(errors, `${path}.progression.blueprintIds`, 'INVALID_BLUEPRINT_IDS', 'progression.blueprintIds must be an array');
    } else {
      for (let i = 0; i < pr.blueprintIds.length; i += 1) {
        errors.push(...validateIdentityId(pr.blueprintIds[i], 'blueprint', `${path}.progression.blueprintIds[${i}]`).errors);
      }
    }
  }

  // Possessions
  if (!isPlainObject(passport.possessions)) {
    pushError(errors, `${path}.possessions`, 'MISSING_POSSESSIONS', 'CharacterPassport.possessions is required');
  } else {
    const pos = passport.possessions;
    const seenInstanceIds = new Set();
    if (!Array.isArray(pos.inventory)) {
      pushError(errors, `${path}.possessions.inventory`, 'INVALID_INVENTORY', 'possessions.inventory must be an array');
    } else {
      for (let i = 0; i < pos.inventory.length; i += 1) {
        checkPortableItem(pos.inventory[i], `${path}.possessions.inventory[${i}]`, errors);
        const iid = pos.inventory[i]?.instanceId;
        if (typeof iid === 'string') {
          if (seenInstanceIds.has(iid)) {
            pushError(
              errors,
              `${path}.possessions.inventory[${i}].instanceId`,
              'DUPLICATE_ITEM_INSTANCE_ID',
              `Duplicate inventory item instanceId "${iid}"`
            );
          }
          seenInstanceIds.add(iid);
        }
      }
    }

    if (!isPlainObject(pos.equippedBySlot)) {
      pushError(errors, `${path}.possessions.equippedBySlot`, 'INVALID_EQUIPPED_MAP', 'equippedBySlot must be a plain object');
    } else {
      for (const [slotKey, instId] of Object.entries(pos.equippedBySlot)) {
        if (instId !== null) {
          errors.push(
            ...validateIdentityId(instId, 'itemInstance', `${path}.possessions.equippedBySlot.${slotKey}`).errors
          );
        }
      }
    }

    if (!isPlainObject(pos.wardrobe)) {
      pushError(errors, `${path}.possessions.wardrobe`, 'MISSING_WARDROBE', 'possessions.wardrobe is required');
    } else {
      for (const wk of ['unlockedGarmentIds', 'unlockedDyeIds', 'unlockedAppearanceIds']) {
        if (!Array.isArray(pos.wardrobe[wk]) || !pos.wardrobe[wk].every((v) => isNonEmptyString(v))) {
          pushError(
            errors,
            `${path}.possessions.wardrobe.${wk}`,
            'INVALID_STRING_ARRAY',
            `wardrobe.${wk} must be an array of non-empty strings`
          );
        }
      }
    }

    for (const compKey of ['companions', 'mounts']) {
      if (!Array.isArray(pos[compKey])) {
        pushError(errors, `${path}.possessions.${compKey}`, 'INVALID_COMPANION_LIST', `possessions.${compKey} must be an array`);
      } else {
        for (let i = 0; i < pos[compKey].length; i += 1) {
          const c = pos[compKey][i];
          const cPath = `${path}.possessions.${compKey}[${i}]`;
          if (!isPlainObject(c)) {
            pushError(errors, cPath, 'INVALID_COMPANION', 'Registered companion must be a plain object');
            continue;
          }
          errors.push(...validateIdentityId(c.companionInstanceId, 'itemInstance', `${cPath}.companionInstanceId`).errors);
          if (!isNonEmptyString(c.speciesId)) {
            pushError(errors, `${cPath}.speciesId`, 'MISSING_FIELD', 'speciesId is required');
          }
          if (!isNonEmptyString(c.displayName)) {
            pushError(errors, `${cPath}.displayName`, 'MISSING_FIELD', 'displayName is required');
          }
          if (!['pet', 'mount', 'companion'].includes(c.kind)) {
            pushError(errors, `${cPath}.kind`, 'INVALID_COMPANION_KIND', 'kind must be pet, mount, or companion');
          }
          if (c.provenance !== undefined) {
            errors.push(...validateProvenanceStamp(c.provenance, `${cPath}.provenance`).errors);
          }
        }
      }
    }

    if (!Array.isArray(pos.titleIds) || !pos.titleIds.every((t) => isNonEmptyString(t))) {
      pushError(errors, `${path}.possessions.titleIds`, 'INVALID_TITLES', 'titleIds must be an array of non-empty strings');
    }
    if (pos.activeTitleId !== null && !isNonEmptyString(pos.activeTitleId)) {
      pushError(errors, `${path}.possessions.activeTitleId`, 'INVALID_ACTIVE_TITLE', 'activeTitleId must be null or non-empty string');
    }

    if (!Array.isArray(pos.packedBlueprints)) {
      pushError(
        errors,
        `${path}.possessions.packedBlueprints`,
        'INVALID_PACKED_BLUEPRINTS',
        'possessions.packedBlueprints must be an array'
      );
    } else {
      for (let i = 0; i < pos.packedBlueprints.length; i += 1) {
        const bp = pos.packedBlueprints[i];
        const bpPath = `${path}.possessions.packedBlueprints[${i}]`;
        if (!isPlainObject(bp) || bp.blueprintId === undefined) {
          pushError(errors, bpPath, 'PORTABLE_BLUEPRINT_REQUIRED_ID', 'Packed blueprint must include a valid blueprintId');
        } else {
          errors.push(...validatePlotLocalDocument(bp, bpPath).errors);
        }
      }
    }
  }

  // ClaimBox
  if (!Array.isArray(passport.claimBox)) {
    pushError(errors, `${path}.claimBox`, 'INVALID_CLAIM_BOX', 'CharacterPassport.claimBox must be an array');
  } else {
    for (let i = 0; i < passport.claimBox.length; i += 1) {
      const entry = passport.claimBox[i];
      const ePath = `${path}.claimBox[${i}]`;
      if (!isPlainObject(entry)) {
        pushError(errors, ePath, 'INVALID_CLAIM_BOX_ENTRY', 'ClaimBoxEntry must be a plain object');
        continue;
      }
      if (!isNonEmptyString(entry.claimEntryId)) {
        pushError(errors, `${ePath}.claimEntryId`, 'MISSING_FIELD', 'claimEntryId is required');
      }
      if (!isNonEmptyString(entry.claimKey)) {
        pushError(errors, `${ePath}.claimKey`, 'MISSING_FIELD', 'claimKey is required');
      }
      errors.push(...validateIdentityId(entry.recipientPassportId, 'passport', `${ePath}.recipientPassportId`).errors);
      errors.push(...validateIdentityId(entry.originWorldId, 'world', `${ePath}.originWorldId`).errors);
      if (!isNonEmptyString(entry.rewardDefinitionId)) {
        pushError(errors, `${ePath}.rewardDefinitionId`, 'MISSING_FIELD', 'rewardDefinitionId is required');
      }
      if (!REWARD_CATEGORIES.includes(entry.category)) {
        pushError(errors, `${ePath}.category`, 'INVALID_REWARD_CATEGORY', 'Invalid ClaimBoxEntry.category');
      }
      if (!CLAIM_BOX_REASONS.includes(entry.reason)) {
        pushError(errors, `${ePath}.reason`, 'INVALID_CLAIM_REASON', 'Invalid ClaimBoxEntry.reason');
      }
      if (!CLAIM_BOX_STATUSES.includes(entry.status)) {
        pushError(errors, `${ePath}.status`, 'INVALID_CLAIM_STATUS', 'Invalid ClaimBoxEntry.status');
      }
      if (!isNonEmptyString(entry.createdAtUtc) || Number.isNaN(Date.parse(entry.createdAtUtc))) {
        pushError(errors, `${ePath}.createdAtUtc`, 'INVALID_TIMESTAMP', 'createdAtUtc must be a valid ISO-8601 UTC string');
      }
      if (entry.itemInstance !== undefined) {
        checkPortableItem(entry.itemInstance, `${ePath}.itemInstance`, errors);
      }
      if (entry.provenance !== undefined) {
        errors.push(...validateProvenanceStamp(entry.provenance, `${ePath}.provenance`).errors);
      }
    }
  }

  // Owned Plot Refs & Provenance Refs
  if (!Array.isArray(passport.ownedPlotRefs)) {
    pushError(errors, `${path}.ownedPlotRefs`, 'INVALID_PLOT_REFS', 'ownedPlotRefs must be an array');
  } else {
    for (let i = 0; i < passport.ownedPlotRefs.length; i += 1) {
      const ref = passport.ownedPlotRefs[i];
      const rPath = `${path}.ownedPlotRefs[${i}]`;
      if (!isPlainObject(ref)) {
        pushError(errors, rPath, 'INVALID_PLOT_REF', 'PlotRef must be a plain object');
        continue;
      }
      errors.push(...validateIdentityId(ref.plotId, 'plot', `${rPath}.plotId`).errors);
      errors.push(...validateIdentityId(ref.worldId, 'world', `${rPath}.worldId`).errors);
      if (!isNonEmptyString(ref.worldName)) {
        pushError(errors, `${rPath}.worldName`, 'MISSING_FIELD', 'PlotRef.worldName is required');
      }
      if (!isNonEmptyString(ref.regionId)) {
        pushError(errors, `${rPath}.regionId`, 'MISSING_FIELD', 'PlotRef.regionId is required');
      }
      if (!isNonEmptyString(ref.estateName)) {
        pushError(errors, `${rPath}.estateName`, 'MISSING_FIELD', 'PlotRef.estateName is required');
      }
      if (!isPositiveInteger(ref.tier)) {
        pushError(errors, `${rPath}.tier`, 'INVALID_PLOT_TIER', 'PlotRef.tier must be a positive integer');
      }
    }
  }
  if (!Array.isArray(passport.provenanceRefs) || !passport.provenanceRefs.every((r) => isNonEmptyString(r))) {
    pushError(errors, `${path}.provenanceRefs`, 'INVALID_PROVENANCE_REFS', 'provenanceRefs must be an array of strings');
  }

  // Strictly internal HiddenFortuneVector (never render numeric values in UI)
  if (!isPlainObject(passport.hiddenFortune)) {
    pushError(errors, `${path}.hiddenFortune`, 'MISSING_HIDDEN_FORTUNE', 'CharacterPassport.hiddenFortune is required');
  } else {
    const hf = passport.hiddenFortune;
    if (hf.neverDisplayNumericValues !== true) {
      pushError(
        errors,
        `${path}.hiddenFortune.neverDisplayNumericValues`,
        'HIDDEN_FORTUNE_EXPOSURE_GUARD_MISSING',
        'hiddenFortune.neverDisplayNumericValues must be strictly true'
      );
    }
    if (hf.exposedToPlayer === true || 'numericDisplayText' in hf || 'uiDisplayLabel' in hf) {
      pushError(
        errors,
        `${path}.hiddenFortune`,
        'HIDDEN_FORTUNE_UI_LEAK',
        'HiddenFortuneVector numeric fields must never be marked exposed or formatted for player UI'
      );
    }
    for (const axis of ['explorationAttunement', 'craftSerendipity', 'ecologicalHarmony', 'socialResonance']) {
      if (!isFiniteNumber(hf[axis]) || hf[axis] < 0 || hf[axis] > 100) {
        pushError(
          errors,
          `${path}.hiddenFortune.${axis}`,
          'INVALID_FORTUNE_AXIS',
          `hiddenFortune.${axis} must be a finite number in [0, 100]`
        );
      }
    }
    if (!FORTUNE_OMEN_BANDS.includes(hf.omenBand)) {
      pushError(
        errors,
        `${path}.hiddenFortune.omenBand`,
        'INVALID_OMEN_BAND',
        `hiddenFortune.omenBand must be one of ${FORTUNE_OMEN_BANDS.join(', ')}`
      );
    }
    if (!isNonNegativeInteger(hf.lastEvaluatedDay)) {
      pushError(
        errors,
        `${path}.hiddenFortune.lastEvaluatedDay`,
        'INVALID_EVALUATED_DAY',
        'hiddenFortune.lastEvaluatedDay must be a non-negative integer'
      );
    }
  }

  if (!PASSPORT_TRUST_DOMAINS.includes(passport.trustDomain)) {
    pushError(
      errors,
      `${path}.trustDomain`,
      'INVALID_TRUST_DOMAIN',
      `trustDomain must be one of ${PASSPORT_TRUST_DOMAINS.join(', ')}`
    );
  }
  if (!PASSPORT_TRAVEL_STATES.includes(passport.travelState)) {
    pushError(
      errors,
      `${path}.travelState`,
      'INVALID_TRAVEL_STATE',
      `travelState must be one of ${PASSPORT_TRAVEL_STATES.join(', ')}`
    );
  }
  if (passport.homeWorldId !== undefined && passport.homeWorldId !== null) {
    errors.push(...validateIdentityId(passport.homeWorldId, 'world', `${path}.homeWorldId`).errors);
  }
  if (!isNonNegativeInteger(passport.lastCommittedReceiptSeq)) {
    pushError(
      errors,
      `${path}.lastCommittedReceiptSeq`,
      'INVALID_RECEIPT_SEQ',
      'lastCommittedReceiptSeq must be a non-negative integer'
    );
  }

  errors.push(...validateTextHygiene(passport, path).errors);
  scanForNonSerializableLeaks(passport, path, errors);
  return makeResult(errors);
}

/**
 * Validates a deterministic WorldDescriptor (A-P02 / A-P03 / A-P05).
 */
export function validateWorldDescriptor(descriptor, path = 'worldDescriptor') {
  const errors = [];
  if (!isPlainObject(descriptor)) {
    pushError(errors, path, 'INVALID_WORLD_DESCRIPTOR', 'WorldDescriptor must be a plain object');
    return makeResult(errors);
  }

  errors.push(...validateIdentityId(descriptor.worldId, 'world', `${path}.worldId`).errors);
  if (!isNonEmptyString(descriptor.worldSeed)) {
    pushError(errors, `${path}.worldSeed`, 'MISSING_WORLD_SEED', 'worldSeed is required');
  }
  if (!WORLD_MODES.includes(descriptor.worldMode)) {
    pushError(
      errors,
      `${path}.worldMode`,
      'INVALID_WORLD_MODE',
      `worldMode must be one of ${WORLD_MODES.join(', ')}`
    );
  } else if (descriptor.worldMode === 'official_standard' && !isNonEmptyString(descriptor.presetId)) {
    pushError(
      errors,
      `${path}.presetId`,
      'MISSING_STANDARD_PRESET_ID',
      'official_standard worlds MUST specify a non-empty presetId'
    );
  }
  if (descriptor.presetId !== undefined && !isNonEmptyString(descriptor.presetId)) {
    pushError(errors, `${path}.presetId`, 'INVALID_PRESET_ID', 'presetId must be a non-empty string when specified');
  }
  if (!isPositiveInteger(descriptor.generatorVersion)) {
    pushError(
      errors,
      `${path}.generatorVersion`,
      'INVALID_GENERATOR_VERSION',
      'generatorVersion must be a positive integer'
    );
  }
  if (!isPositiveInteger(descriptor.hubTopologyVersion)) {
    pushError(
      errors,
      `${path}.hubTopologyVersion`,
      'INVALID_HUB_TOPOLOGY_VERSION',
      'hubTopologyVersion must be a positive integer'
    );
  }
  if (!isNonEmptyString(descriptor.gameplayManifestHash) || !HASH_DIGEST_PATTERN.test(descriptor.gameplayManifestHash)) {
    pushError(
      errors,
      `${path}.gameplayManifestHash`,
      'INVALID_MANIFEST_HASH',
      'gameplayManifestHash must be a valid digest string'
    );
  }
  if (
    descriptor.visualManifestHash !== undefined &&
    (!isNonEmptyString(descriptor.visualManifestHash) || !HASH_DIGEST_PATTERN.test(descriptor.visualManifestHash))
  ) {
    pushError(
      errors,
      `${path}.visualManifestHash`,
      'INVALID_MANIFEST_HASH',
      'visualManifestHash must be a valid digest string when specified'
    );
  }
  if (!isNonEmptyString(descriptor.rulesetHash) || !HASH_DIGEST_PATTERN.test(descriptor.rulesetHash)) {
    pushError(errors, `${path}.rulesetHash`, 'INVALID_RULESET_HASH', 'rulesetHash must be a valid digest string');
  }
  if (!isPositiveInteger(descriptor.rarityPlanVersion)) {
    pushError(
      errors,
      `${path}.rarityPlanVersion`,
      'INVALID_RARITY_PLAN_VERSION',
      'rarityPlanVersion must be a positive integer'
    );
  }
  if (descriptor.worldName !== undefined && !isNonEmptyString(descriptor.worldName)) {
    pushError(errors, `${path}.worldName`, 'INVALID_WORLD_NAME', 'worldName must be non-empty when specified');
  }

  errors.push(...validateTextHygiene(descriptor, path).errors);
  return makeResult(errors);
}

/**
 * Validates a data-driven tunable RarityTuningProfile across tiers 0..4 and
 * optional override layers (A-P06).
 */
export function validateRarityTuningProfile(profile, path = 'rarityTuningProfile') {
  const errors = [];
  if (!isPlainObject(profile)) {
    pushError(errors, path, 'INVALID_RARITY_TUNING_PROFILE', 'RarityTuningProfile must be a plain object');
    return makeResult(errors);
  }

  if (!isNonEmptyString(profile.profileId) || !SLUG_PATTERN.test(profile.profileId)) {
    pushError(errors, `${path}.profileId`, 'INVALID_PROFILE_ID', 'profileId must be a valid lowercase slug');
  }
  if (!isPositiveInteger(profile.version)) {
    pushError(errors, `${path}.version`, 'INVALID_VERSION', 'version must be a positive integer');
  }
  if (profile.schemaVersion !== 1) {
    pushError(errors, `${path}.schemaVersion`, 'INVALID_SCHEMA_VERSION', 'schemaVersion must be 1');
  }
  if (!isNonEmptyString(profile.label)) {
    pushError(errors, `${path}.label`, 'MISSING_FIELD', 'label is required');
  }

  if (!isPlainObject(profile.tiers)) {
    pushError(errors, `${path}.tiers`, 'MISSING_TIERS', 'tiers map covering tiers 0..4 is required');
  } else {
    for (const t of [0, 1, 2, 3, 4]) {
      const spec = profile.tiers[t] ?? profile.tiers[String(t)];
      const tPath = `${path}.tiers[${t}]`;
      if (!isPlainObject(spec)) {
        pushError(errors, tPath, 'MISSING_TIER_SPEC', `Missing RarityTierBudgetSpec for tier ${t}`);
        continue;
      }
      if (spec.tier !== t) {
        pushError(errors, `${tPath}.tier`, 'TIER_KEY_MISMATCH', `Expected tier ${t}, received ${JSON.stringify(spec.tier)}`);
      }
      if (!isNonNegativeInteger(spec.minPerWorld)) {
        pushError(errors, `${tPath}.minPerWorld`, 'INVALID_MIN_PER_WORLD', 'minPerWorld must be a non-negative integer');
      }
      if (!isNonNegativeInteger(spec.maxPerWorld)) {
        pushError(errors, `${tPath}.maxPerWorld`, 'INVALID_MAX_PER_WORLD', 'maxPerWorld must be a non-negative integer');
      }
      if (
        isNonNegativeInteger(spec.minPerWorld) &&
        isNonNegativeInteger(spec.maxPerWorld) &&
        spec.minPerWorld > spec.maxPerWorld
      ) {
        pushError(
          errors,
          `${tPath}.minPerWorld`,
          'INVERTED_TIER_RANGE',
          `minPerWorld (${spec.minPerWorld}) exceeds maxPerWorld (${spec.maxPerWorld})`
        );
      }
      if (!isFiniteNumber(spec.selectionWeight) || spec.selectionWeight < 0) {
        pushError(errors, `${tPath}.selectionWeight`, 'INVALID_WEIGHT', 'selectionWeight must be a finite number >= 0');
      }
      if (!isFiniteNumber(spec.luckSensitivity) || spec.luckSensitivity < 0 || spec.luckSensitivity > 2) {
        pushError(
          errors,
          `${tPath}.luckSensitivity`,
          'INVALID_LUCK_SENSITIVITY',
          'luckSensitivity must be a finite number in [0, 2]'
        );
      }
      if (spec.replenishCooldownDays !== null) {
        if (!isFiniteNumber(spec.replenishCooldownDays) || spec.replenishCooldownDays <= 0) {
          pushError(
            errors,
            `${tPath}.replenishCooldownDays`,
            'INVALID_COOLDOWN_DAYS',
            'replenishCooldownDays must be null or a positive finite number'
          );
        } else if (t >= 3) {
          pushError(
            errors,
            `${tPath}.replenishCooldownDays`,
            'HIGH_TIER_TIMER_REFRESH_FORBIDDEN',
            `Tier ${t} opportunities MUST NOT passively refresh on a timer (replenishCooldownDays must be null)`
          );
        }
      }
      if (typeof spec.allowDuplicateFamilyInWorld !== 'boolean') {
        pushError(
          errors,
          `${tPath}.allowDuplicateFamilyInWorld`,
          'INVALID_BOOLEAN',
          'allowDuplicateFamilyInWorld must be boolean'
        );
      } else if (t >= 3 && spec.allowDuplicateFamilyInWorld === true) {
        pushError(
          errors,
          `${tPath}.allowDuplicateFamilyInWorld`,
          'HIGH_TIER_DUPLICATE_FAMILY_FORBIDDEN',
          `Tier ${t} encounter families MUST NOT duplicate within the same world`
        );
      }

      for (const subMinKey of ['perPolityMinimum', 'requireLifeBranchMinimum', 'requireAdventureBranchMinimum']) {
        if (spec[subMinKey] !== undefined) {
          if (!isNonNegativeInteger(spec[subMinKey])) {
            pushError(errors, `${tPath}.${subMinKey}`, 'INVALID_SUB_MINIMUM', `${subMinKey} must be a non-negative integer`);
          } else if (isNonNegativeInteger(spec.maxPerWorld) && spec[subMinKey] > spec.maxPerWorld) {
            pushError(
              errors,
              `${tPath}.${subMinKey}`,
              'SUB_MINIMUM_EXCEEDS_MAX',
              `${subMinKey} (${spec[subMinKey]}) exceeds maxPerWorld (${spec.maxPerWorld})`
            );
          }
        }
      }
      if (
        isNonNegativeInteger(spec.requireLifeBranchMinimum) &&
        isNonNegativeInteger(spec.requireAdventureBranchMinimum) &&
        isNonNegativeInteger(spec.maxPerWorld) &&
        spec.requireLifeBranchMinimum + spec.requireAdventureBranchMinimum > spec.maxPerWorld
      ) {
        pushError(
          errors,
          tPath,
          'BRANCH_MINIMUMS_EXCEED_MAX',
          'Sum of requireLifeBranchMinimum and requireAdventureBranchMinimum exceeds maxPerWorld'
        );
      }
    }
  }

  if (
    profile.maxRepeatFamilyRateAcrossConsecutiveWorlds !== undefined &&
    (!isFiniteNumber(profile.maxRepeatFamilyRateAcrossConsecutiveWorlds) ||
      profile.maxRepeatFamilyRateAcrossConsecutiveWorlds < 0 ||
      profile.maxRepeatFamilyRateAcrossConsecutiveWorlds > 1)
  ) {
    pushError(
      errors,
      `${path}.maxRepeatFamilyRateAcrossConsecutiveWorlds`,
      'INVALID_REPEAT_RATE',
      'maxRepeatFamilyRateAcrossConsecutiveWorlds must be in [0, 1]'
    );
  }

  if (profile.override !== undefined && profile.override !== null) {
    const ov = profile.override;
    const ovPath = `${path}.override`;
    if (!isPlainObject(ov)) {
      pushError(errors, ovPath, 'INVALID_TUNING_OVERRIDE', 'override must be a plain object or null');
    } else {
      if (!isNonEmptyString(ov.overrideId)) {
        pushError(errors, `${ovPath}.overrideId`, 'MISSING_FIELD', 'override.overrideId is required');
      }
      if (!isNonEmptyString(ov.reason)) {
        pushError(errors, `${ovPath}.reason`, 'MISSING_FIELD', 'override.reason is required');
      }
      if (
        ov.globalLuckMultiplier !== undefined &&
        (!isFiniteNumber(ov.globalLuckMultiplier) || ov.globalLuckMultiplier < 0 || ov.globalLuckMultiplier > 2)
      ) {
        pushError(
          errors,
          `${ovPath}.globalLuckMultiplier`,
          'INVALID_LUCK_MULTIPLIER',
          'globalLuckMultiplier must be a finite number in [0, 2]'
        );
      }
      if (ov.tierOverrides !== undefined) {
        if (!isPlainObject(ov.tierOverrides)) {
          pushError(errors, `${ovPath}.tierOverrides`, 'INVALID_TIER_OVERRIDES', 'tierOverrides must be a plain object');
        } else {
          for (const [tierKey, patch] of Object.entries(ov.tierOverrides)) {
            const tNum = Number(tierKey);
            if (![0, 1, 2, 3, 4].includes(tNum) || String(tNum) !== tierKey) {
              pushError(errors, `${ovPath}.tierOverrides.${tierKey}`, 'INVALID_TIER_KEY', `Invalid tier key "${tierKey}"`);
              continue;
            }
            if (!isPlainObject(patch)) {
              pushError(errors, `${ovPath}.tierOverrides.${tierKey}`, 'INVALID_TIER_PATCH', 'Tier override must be an object');
              continue;
            }
            if (patch.minPerWorld !== undefined && !isNonNegativeInteger(patch.minPerWorld)) {
              pushError(errors, `${ovPath}.tierOverrides.${tierKey}.minPerWorld`, 'INVALID_MIN_PER_WORLD', 'Invalid minPerWorld');
            }
            if (patch.maxPerWorld !== undefined && !isNonNegativeInteger(patch.maxPerWorld)) {
              pushError(errors, `${ovPath}.tierOverrides.${tierKey}.maxPerWorld`, 'INVALID_MAX_PER_WORLD', 'Invalid maxPerWorld');
            }
            if (
              isNonNegativeInteger(patch.minPerWorld) &&
              isNonNegativeInteger(patch.maxPerWorld) &&
              patch.minPerWorld > patch.maxPerWorld
            ) {
              pushError(
                errors,
                `${ovPath}.tierOverrides.${tierKey}.minPerWorld`,
                'INVERTED_TIER_RANGE',
                'Override minPerWorld exceeds maxPerWorld'
              );
            }
            if (
              patch.luckSensitivity !== undefined &&
              (!isFiniteNumber(patch.luckSensitivity) || patch.luckSensitivity < 0 || patch.luckSensitivity > 2)
            ) {
              pushError(
                errors,
                `${ovPath}.tierOverrides.${tierKey}.luckSensitivity`,
                'INVALID_LUCK_SENSITIVITY',
                'Override luckSensitivity must be in [0, 2]'
              );
            }
            if (tNum >= 3 && patch.replenishCooldownDays !== undefined && patch.replenishCooldownDays !== null) {
              pushError(
                errors,
                `${ovPath}.tierOverrides.${tierKey}.replenishCooldownDays`,
                'HIGH_TIER_TIMER_REFRESH_FORBIDDEN',
                `Override cannot enable passive timer refresh on tier ${tNum}`
              );
            }
            if (tNum >= 3 && patch.allowDuplicateFamilyInWorld === true) {
              pushError(
                errors,
                `${ovPath}.tierOverrides.${tierKey}.allowDuplicateFamilyInWorld`,
                'HIGH_TIER_DUPLICATE_FAMILY_FORBIDDEN',
                `Override cannot allow duplicate families on tier ${tNum}`
              );
            }
          }
        }
      }
      const disabledSet = new Set();
      if (ov.disabledFamilyIds !== undefined) {
        if (!Array.isArray(ov.disabledFamilyIds) || !ov.disabledFamilyIds.every((s) => isNonEmptyString(s))) {
          pushError(errors, `${ovPath}.disabledFamilyIds`, 'INVALID_STRING_ARRAY', 'disabledFamilyIds must be string[]');
        } else {
          for (const fid of ov.disabledFamilyIds) disabledSet.add(fid);
        }
      }
      if (ov.forcedFamilyIds !== undefined) {
        if (!Array.isArray(ov.forcedFamilyIds) || !ov.forcedFamilyIds.every((s) => isNonEmptyString(s))) {
          pushError(errors, `${ovPath}.forcedFamilyIds`, 'INVALID_STRING_ARRAY', 'forcedFamilyIds must be string[]');
        } else {
          for (const fid of ov.forcedFamilyIds) {
            if (disabledSet.has(fid)) {
              pushError(
                errors,
                `${ovPath}.forcedFamilyIds`,
                'CONFLICTING_FAMILY_OVERRIDE',
                `Family "${fid}" cannot be simultaneously disabled and forced`
              );
            }
          }
        }
      }
    }
  }

  errors.push(...validateTextHygiene(profile, path).errors);
  return makeResult(errors);
}

/**
 * Validates an immutable item/companion ProvenanceStamp (A-P06).
 */
export function validateProvenanceStamp(stamp, path = 'provenance') {
  const errors = [];
  if (!isPlainObject(stamp)) {
    pushError(errors, path, 'INVALID_PROVENANCE_STAMP', 'ProvenanceStamp must be a plain object');
    return makeResult(errors);
  }
  if (stamp.version !== 1) {
    pushError(errors, `${path}.version`, 'INVALID_PROVENANCE_VERSION', 'ProvenanceStamp.version must be 1');
  }
  errors.push(...validateIdentityId(stamp.instanceId, 'itemInstance', `${path}.instanceId`).errors);
  if (!isNonEmptyString(stamp.definitionId)) {
    pushError(errors, `${path}.definitionId`, 'MISSING_FIELD', 'definitionId is required');
  }
  errors.push(...validateIdentityId(stamp.originWorldId, 'world', `${path}.originWorldId`).errors);
  if (!isNonEmptyString(stamp.originWorldName)) {
    pushError(errors, `${path}.originWorldName`, 'MISSING_FIELD', 'originWorldName is required');
  }
  if (!isNonEmptyString(stamp.originSeedDigest) || !SHORT_SEED_DIGEST_PATTERN.test(stamp.originSeedDigest)) {
    pushError(
      errors,
      `${path}.originSeedDigest`,
      'INVALID_SEED_DIGEST',
      'originSeedDigest must be a short 4-16 character hex digest (never raw full worldSeed)'
    );
  }
  if (!isPositiveInteger(stamp.generatorVersion)) {
    pushError(errors, `${path}.generatorVersion`, 'INVALID_GENERATOR_VERSION', 'generatorVersion must be a positive integer');
  }
  errors.push(...validateIdentityId(stamp.sourceEncounterId, 'encounter', `${path}.sourceEncounterId`).errors);
  if (!isNonEmptyString(stamp.sourceQuestNameKey)) {
    pushError(errors, `${path}.sourceQuestNameKey`, 'MISSING_FIELD', 'sourceQuestNameKey is required');
  }
  if (!isNonEmptyString(stamp.sourceLocationKey)) {
    pushError(errors, `${path}.sourceLocationKey`, 'MISSING_FIELD', 'sourceLocationKey is required');
  }
  errors.push(...validateIdentityId(stamp.firstOwnerPassportId, 'passport', `${path}.firstOwnerPassportId`).errors);
  if (!isNonEmptyString(stamp.firstOwnerDisplayName)) {
    pushError(errors, `${path}.firstOwnerDisplayName`, 'MISSING_FIELD', 'firstOwnerDisplayName is required');
  }
  if (!isNonNegativeInteger(stamp.acquiredGameDay)) {
    pushError(errors, `${path}.acquiredGameDay`, 'INVALID_GAME_DAY', 'acquiredGameDay must be a non-negative integer');
  }
  if (!isFiniteNumber(stamp.acquiredWorldTime) || stamp.acquiredWorldTime < 0) {
    pushError(errors, `${path}.acquiredWorldTime`, 'INVALID_WORLD_TIME', 'acquiredWorldTime must be >= 0');
  }
  if (stamp.creatorPassportId !== undefined) {
    errors.push(...validateIdentityId(stamp.creatorPassportId, 'passport', `${path}.creatorPassportId`).errors);
  }
  if (stamp.parentInstanceIds !== undefined) {
    if (!Array.isArray(stamp.parentInstanceIds)) {
      pushError(errors, `${path}.parentInstanceIds`, 'INVALID_PARENT_INSTANCES', 'parentInstanceIds must be an array');
    } else {
      for (let i = 0; i < stamp.parentInstanceIds.length; i += 1) {
        errors.push(...validateIdentityId(stamp.parentInstanceIds[i], 'itemInstance', `${path}.parentInstanceIds[${i}]`).errors);
      }
    }
  }
  if (!PROVENANCE_TRUST_DOMAINS.includes(stamp.trustDomain)) {
    pushError(
      errors,
      `${path}.trustDomain`,
      'INVALID_TRUST_DOMAIN',
      `trustDomain must be one of ${PROVENANCE_TRUST_DOMAINS.join(', ')}`
    );
  }
  if (!isNonEmptyString(stamp.receiptId)) {
    pushError(errors, `${path}.receiptId`, 'MISSING_FIELD', 'receiptId is required');
  }
  if (stamp.trustDomain === 'verified') {
    if (!isNonEmptyString(stamp.issuerId)) {
      pushError(errors, `${path}.issuerId`, 'MISSING_VERIFIED_ISSUER', 'Verified ProvenanceStamp requires issuerId');
    }
    if (!isNonEmptyString(stamp.signature)) {
      pushError(errors, `${path}.signature`, 'MISSING_VERIFIED_SIGNATURE', 'Verified ProvenanceStamp requires signature');
    }
  }

  errors.push(...validateTextHygiene(stamp, path).errors);
  return makeResult(errors);
}

/**
 * Validates optional Track C C8/C9 AssetDiscoveryMeta while enforcing the
 * Track C vs Track A/B authority boundary (A-P08).
 */
export function validateAssetDiscoveryMeta(meta, path = 'discoveryMeta') {
  const errors = [];
  if (!isPlainObject(meta)) {
    pushError(errors, path, 'INVALID_DISCOVERY_META', 'AssetDiscoveryMeta must be a plain object');
    return makeResult(errors);
  }
  if (meta.schemaVersion !== 1) {
    pushError(errors, `${path}.schemaVersion`, 'INVALID_SCHEMA_VERSION', 'AssetDiscoveryMeta.schemaVersion must be 1');
  }

  // Enforce Track C permission boundary: core-adjudicated fields are forbidden
  for (const forbidden of FORBIDDEN_DISCOVERY_CORE_FIELDS) {
    if (forbidden in meta) {
      pushError(
        errors,
        `${path}.${forbidden}`,
        'FORBIDDEN_CORE_ADJUDICATED_FIELD',
        `Field "${forbidden}" is adjudicated by Track A/B core and forbidden in Track C AssetDiscoveryMeta`
      );
    }
  }

  if (
    meta.rarityTier !== undefined &&
    (!Number.isInteger(meta.rarityTier) || meta.rarityTier < 0 || meta.rarityTier > 4)
  ) {
    pushError(errors, `${path}.rarityTier`, 'INVALID_RARITY_TIER', 'rarityTier must be an integer in [0, 4]');
  }
  if (meta.provenanceEligible !== undefined && typeof meta.provenanceEligible !== 'boolean') {
    pushError(errors, `${path}.provenanceEligible`, 'INVALID_BOOLEAN', 'provenanceEligible must be boolean');
  }
  if (meta.rewardCategory !== undefined && !REWARD_CATEGORIES.includes(meta.rewardCategory)) {
    pushError(
      errors,
      `${path}.rewardCategory`,
      'INVALID_REWARD_CATEGORY',
      `rewardCategory must be one of ${REWARD_CATEGORIES.join(', ')}`
    );
  }
  for (const strField of [
    'familyId',
    'variantId',
    'appearanceSignature',
    'hubAnchorTag',
    'interactionPurpose',
    'hybridProfileId',
    'i18nKey',
    'i18nLoreKey',
  ]) {
    if (meta[strField] !== undefined && !isNonEmptyString(meta[strField])) {
      pushError(errors, `${path}.${strField}`, 'INVALID_STRING', `${strField} must be a non-empty string when present`);
    }
  }
  for (const arrField of ['biomeTags', 'climateTags', 'cultureTags', 'sourceEventTags']) {
    if (meta[arrField] !== undefined) {
      if (!Array.isArray(meta[arrField]) || !meta[arrField].every((v) => isNonEmptyString(v))) {
        pushError(
          errors,
          `${path}.${arrField}`,
          'INVALID_STRING_ARRAY',
          `${arrField} must be an array of non-empty strings when present`
        );
      }
    }
  }
  for (const boolField of ['blueprintEligible', 'companionEligible']) {
    if (meta[boolField] !== undefined && typeof meta[boolField] !== 'boolean') {
      pushError(errors, `${path}.${boolField}`, 'INVALID_BOOLEAN', `${boolField} must be boolean when present`);
    }
  }

  errors.push(...validateTextHygiene(meta, path).errors);
  return makeResult(errors);
}

/**
 * Validates either a PlotLayoutDocument or a PortableBlueprint, strictly
 * enforcing plot-local relative coordinates and zero live-asset leakage on
 * PortableBlueprints (A-P07).
 */
export function validatePlotLocalDocument(doc, path = 'plotDocument') {
  const errors = [];
  if (!isPlainObject(doc)) {
    pushError(errors, path, 'INVALID_PLOT_DOCUMENT', 'Plot document must be a plain object');
    return makeResult(errors);
  }

  if (doc.schemaVersion !== 1) {
    pushError(errors, `${path}.schemaVersion`, 'INVALID_SCHEMA_VERSION', 'schemaVersion must be 1');
  }
  if (doc.coordinateSpace !== 'plot_local') {
    pushError(
      errors,
      `${path}.coordinateSpace`,
      'HARDCODED_WORLD_COORDS_FORBIDDEN',
      'coordinateSpace must be strictly "plot_local"'
    );
  }
  for (const badCoord of FORBIDDEN_WORLD_COORD_FIELDS) {
    if (badCoord in doc) {
      pushError(
        errors,
        `${path}.${badCoord}`,
        'HARDCODED_WORLD_COORDS_FORBIDDEN',
        `Hardcoded world coordinate field "${badCoord}" is forbidden in plot-local documents`
      );
    }
  }
  if (doc.gridSizeM !== 0.5) {
    pushError(errors, `${path}.gridSizeM`, 'INVALID_GRID_SIZE', 'gridSizeM must be canonical 0.5 meters');
  }
  checkAabbBounds(doc.localBounds, `${path}.localBounds`, errors);

  const isBlueprint = doc.blueprintId !== undefined;
  if (isBlueprint) {
    errors.push(...validateIdentityId(doc.blueprintId, 'blueprint', `${path}.blueprintId`).errors);
    errors.push(...validateIdentityId(doc.authorPassportId, 'passport', `${path}.authorPassportId`).errors);
    if (!isNonEmptyString(doc.name)) {
      pushError(errors, `${path}.name`, 'MISSING_FIELD', 'PortableBlueprint.name is required');
    }
    if (doc.sourcePlotId !== undefined) {
      errors.push(...validateIdentityId(doc.sourcePlotId, 'plot', `${path}.sourcePlotId`).errors);
    }
    if (
      !isPlainObject(doc.requiredFootprintCells) ||
      !isPositiveInteger(doc.requiredFootprintCells.width) ||
      !isPositiveInteger(doc.requiredFootprintCells.depth)
    ) {
      pushError(
        errors,
        `${path}.requiredFootprintCells`,
        'INVALID_FOOTPRINT',
        'requiredFootprintCells requires positive integer width and depth'
      );
    }
    if (!Array.isArray(doc.materialPaletteIds) || !doc.materialPaletteIds.every((m) => isNonEmptyString(m))) {
      pushError(
        errors,
        `${path}.materialPaletteIds`,
        'INVALID_MATERIAL_PALETTE',
        'materialPaletteIds must be an array of non-empty strings'
      );
    }
    if (doc.excludesLiveAssets !== true) {
      pushError(
        errors,
        `${path}.excludesLiveAssets`,
        'BLUEPRINT_LIVE_ASSET_GUARD_MISSING',
        'PortableBlueprint.excludesLiveAssets must be strictly true'
      );
    }
    for (const forbiddenLive of FORBIDDEN_BLUEPRINT_LIVE_FIELDS) {
      if (forbiddenLive in doc) {
        pushError(
          errors,
          `${path}.${forbiddenLive}`,
          'BLUEPRINT_LIVE_ASSET_FORBIDDEN',
          `Live asset field "${forbiddenLive}" is forbidden inside PortableBlueprint`
        );
      }
    }
    if (!isNonEmptyString(doc.createdAtUtc) || Number.isNaN(Date.parse(doc.createdAtUtc))) {
      pushError(errors, `${path}.createdAtUtc`, 'INVALID_TIMESTAMP', 'createdAtUtc must be a valid ISO-8601 UTC string');
    }
  } else {
    errors.push(...validateIdentityId(doc.plotId, 'plot', `${path}.plotId`).errors);
    errors.push(...validateIdentityId(doc.worldId, 'world', `${path}.worldId`).errors);
    if (!isNonNegativeInteger(doc.plotRevision)) {
      pushError(errors, `${path}.plotRevision`, 'INVALID_REVISION', 'plotRevision must be a non-negative integer');
    }
  }

  for (const listKey of ['buildings', 'furnishings']) {
    if (!Array.isArray(doc[listKey])) {
      pushError(errors, `${path}.${listKey}`, 'INVALID_PLACEMENTS', `${listKey} must be an array`);
      continue;
    }
    const seenPlacementIds = new Set();
    for (let i = 0; i < doc[listKey].length; i += 1) {
      const p = doc[listKey][i];
      const pPath = `${path}.${listKey}[${i}]`;
      if (!isPlainObject(p)) {
        pushError(errors, pPath, 'INVALID_PLACEMENT', 'PlotLocalPlacement must be a plain object');
        continue;
      }
      if (!isNonEmptyString(p.placementId)) {
        pushError(errors, `${pPath}.placementId`, 'MISSING_FIELD', 'placementId is required');
      } else {
        if (seenPlacementIds.has(p.placementId)) {
          pushError(errors, `${pPath}.placementId`, 'DUPLICATE_PLACEMENT_ID', `Duplicate placementId "${p.placementId}"`);
        }
        seenPlacementIds.add(p.placementId);
      }
      if (!isNonEmptyString(p.assetId)) {
        pushError(errors, `${pPath}.assetId`, 'MISSING_FIELD', 'assetId is required');
      }
      if (!PLOT_PLACEMENT_KINDS.includes(p.kind)) {
        pushError(
          errors,
          `${pPath}.kind`,
          'INVALID_PLACEMENT_KIND',
          `kind must be one of ${PLOT_PLACEMENT_KINDS.join(', ')}`
        );
      }
      if (!isNonNegativeInteger(p.objectVersion)) {
        pushError(errors, `${pPath}.objectVersion`, 'INVALID_OBJECT_VERSION', 'objectVersion must be a non-negative integer');
      }
      for (const badCoord of FORBIDDEN_WORLD_COORD_FIELDS) {
        if (badCoord in p) {
          pushError(
            errors,
            `${pPath}.${badCoord}`,
            'HARDCODED_WORLD_COORDS_FORBIDDEN',
            `Hardcoded world coordinate "${badCoord}" is forbidden on placement`
          );
        }
      }
      if (!isPlainObject(p.transform)) {
        pushError(errors, `${pPath}.transform`, 'MISSING_TRANSFORM', 'PlotLocalTransform is required');
      } else {
        const tf = p.transform;
        for (const badCoord of FORBIDDEN_WORLD_COORD_FIELDS) {
          if (badCoord in tf) {
            pushError(
              errors,
              `${pPath}.transform.${badCoord}`,
              'HARDCODED_WORLD_COORDS_FORBIDDEN',
              `Hardcoded world coordinate "${badCoord}" is forbidden in PlotLocalTransform`
            );
          }
        }
        checkVec3(tf.localPos, `${pPath}.transform.localPos`, errors);
        if (!isFiniteNumber(tf.localYawRad)) {
          pushError(errors, `${pPath}.transform.localYawRad`, 'INVALID_YAW', 'localYawRad must be a finite number in radians');
        }
        if (!Number.isInteger(tf.floorId)) {
          pushError(errors, `${pPath}.transform.floorId`, 'INVALID_FLOOR_ID', 'floorId must be an integer');
        }
        if (!Number.isInteger(tf.gridX) || !Number.isInteger(tf.gridZ)) {
          pushError(errors, `${pPath}.transform`, 'INVALID_GRID_CELL', 'gridX and gridZ must be integers');
        }
        if (tf.scale !== undefined && (!isFiniteNumber(tf.scale) || tf.scale <= 0)) {
          pushError(errors, `${pPath}.transform.scale`, 'INVALID_SCALE', 'scale must be a positive finite number');
        }
      }
    }
  }

  errors.push(...validateTextHygiene(doc, path).errors);
  scanForNonSerializableLeaks(doc, path, errors);
  return makeResult(errors);
}

/**
 * Validates a Grand Luxurious Fixed Core HubAnchor enforcing multi-district
 * handcrafted craftsmanship budgets, socket integrity, and anti-placeholder
 * scale floors (A-P03).
 */
export function validateHubAnchor(anchor, path = 'hubAnchor') {
  const errors = [];
  if (!isPlainObject(anchor)) {
    pushError(errors, path, 'INVALID_HUB_ANCHOR', 'HubAnchor must be a plain object');
    return makeResult(errors);
  }

  if (!isNonEmptyString(anchor.hubId) || !SLUG_PATTERN.test(anchor.hubId)) {
    pushError(errors, `${path}.hubId`, 'INVALID_HUB_ID', 'hubId must be a valid lowercase slug');
  }
  if (!HUB_TIERS.includes(anchor.hubTier)) {
    pushError(errors, `${path}.hubTier`, 'INVALID_HUB_TIER', `hubTier must be one of ${HUB_TIERS.join(', ')}`);
  }
  if (!isNonEmptyString(anchor.polityId)) {
    pushError(errors, `${path}.polityId`, 'MISSING_FIELD', 'polityId is required');
  }
  if (!isPositiveInteger(anchor.topologyVersion)) {
    pushError(errors, `${path}.topologyVersion`, 'INVALID_TOPOLOGY_VERSION', 'topologyVersion must be a positive integer');
  }
  if (anchor.layer !== 'L0_fixed_core') {
    pushError(errors, `${path}.layer`, 'INVALID_HUB_LAYER', 'HubAnchor.layer must be "L0_fixed_core"');
  }

  const boundsOk = checkAabbBounds(anchor.localBounds, `${path}.localBounds`, errors);
  const budget = checkHubCraftsmanshipBudget(
    anchor.craftsmanshipBudget,
    anchor.hubTier,
    `${path}.craftsmanshipBudget`,
    errors
  );

  if (boundsOk && budget && isFiniteNumber(budget.minFootprintSpanMeters)) {
    const spanX = anchor.localBounds.max.x - anchor.localBounds.min.x;
    const spanZ = anchor.localBounds.max.z - anchor.localBounds.min.z;
    if (spanX < budget.minFootprintSpanMeters || spanZ < budget.minFootprintSpanMeters) {
      pushError(
        errors,
        `${path}.localBounds`,
        'HUB_FOOTPRINT_TOO_SMALL',
        `Hub footprint (${spanX}m x ${spanZ}m) is smaller than minFootprintSpanMeters (${budget.minFootprintSpanMeters}m)`
      );
    }
  }

  // Districts
  const districtIds = new Set();
  const landmarkIds = new Set();
  if (!Array.isArray(anchor.districts)) {
    pushError(errors, `${path}.districts`, 'MISSING_DISTRICTS', 'districts array is required');
  } else {
    if (budget && isPositiveInteger(budget.minDistrictCount) && anchor.districts.length < budget.minDistrictCount) {
      pushError(
        errors,
        `${path}.districts`,
        'HUB_DISTRICT_COUNT_TOO_LOW',
        `Hub declares ${anchor.districts.length} district(s), below craftsmanship minimum ${budget.minDistrictCount}`
      );
    }
    for (let i = 0; i < anchor.districts.length; i += 1) {
      const d = anchor.districts[i];
      const dPath = `${path}.districts[${i}]`;
      if (!isPlainObject(d)) {
        pushError(errors, dPath, 'INVALID_DISTRICT', 'HubDistrictSpec must be a plain object');
        continue;
      }
      if (!isNonEmptyString(d.districtId)) {
        pushError(errors, `${dPath}.districtId`, 'MISSING_FIELD', 'districtId is required');
      } else {
        if (districtIds.has(d.districtId)) {
          pushError(errors, `${dPath}.districtId`, 'DUPLICATE_DISTRICT_ID', `Duplicate districtId "${d.districtId}"`);
        }
        districtIds.add(d.districtId);
      }
      if (!isNonEmptyString(d.nameKey)) {
        pushError(errors, `${dPath}.nameKey`, 'MISSING_FIELD', 'nameKey is required');
      }
      if (!HUB_DISTRICT_ROLES.includes(d.role)) {
        pushError(errors, `${dPath}.role`, 'INVALID_DISTRICT_ROLE', `role must be one of ${HUB_DISTRICT_ROLES.join(', ')}`);
      }
      checkAabbBounds(d.localBounds, `${dPath}.localBounds`, errors);
      if (!isPositiveInteger(d.elevationStories)) {
        pushError(errors, `${dPath}.elevationStories`, 'INVALID_STORIES', 'elevationStories must be >= 1');
      }
      if (!Array.isArray(d.landmarkAssetIds) || d.landmarkAssetIds.length === 0 || !d.landmarkAssetIds.every((id) => isNonEmptyString(id))) {
        pushError(errors, `${dPath}.landmarkAssetIds`, 'MISSING_LANDMARKS', 'Each district requires at least one landmarkAssetId');
      } else {
        for (const lid of d.landmarkAssetIds) landmarkIds.add(lid);
      }
      if (!Array.isArray(d.cameraSafeZones) || d.cameraSafeZones.length === 0) {
        pushError(errors, `${dPath}.cameraSafeZones`, 'MISSING_CAMERA_SAFE_ZONES', 'District cameraSafeZones must be non-empty');
      } else {
        for (let z = 0; z < d.cameraSafeZones.length; z += 1) {
          checkAabbBounds(d.cameraSafeZones[z], `${dPath}.cameraSafeZones[${z}]`, errors);
        }
      }
    }
    if (budget && isPositiveInteger(budget.minLandmarkCount) && landmarkIds.size < budget.minLandmarkCount) {
      pushError(
        errors,
        `${path}.districts`,
        'HUB_LANDMARK_COUNT_TOO_LOW',
        `Hub declares ${landmarkIds.size} unique landmark(s), below craftsmanship minimum ${budget.minLandmarkCount}`
      );
    }
  }

  // Service sockets
  if (!Array.isArray(anchor.serviceSockets)) {
    pushError(errors, `${path}.serviceSockets`, 'MISSING_SERVICE_SOCKETS', 'serviceSockets array is required');
  } else {
    if (
      budget &&
      isPositiveInteger(budget.minInteractiveServiceSockets) &&
      anchor.serviceSockets.length < budget.minInteractiveServiceSockets
    ) {
      pushError(
        errors,
        `${path}.serviceSockets`,
        'HUB_SERVICE_SOCKET_COUNT_TOO_LOW',
        `Hub declares ${anchor.serviceSockets.length} service socket(s), below minimum ${budget.minInteractiveServiceSockets}`
      );
    }
    for (let i = 0; i < anchor.serviceSockets.length; i += 1) {
      const s = anchor.serviceSockets[i];
      const sPath = `${path}.serviceSockets[${i}]`;
      if (!isPlainObject(s)) {
        pushError(errors, sPath, 'INVALID_SERVICE_SOCKET', 'ServiceSocket must be a plain object');
        continue;
      }
      if (!isNonEmptyString(s.socketId)) {
        pushError(errors, `${sPath}.socketId`, 'MISSING_FIELD', 'socketId is required');
      }
      if (!HUB_SERVICE_KINDS.includes(s.serviceKind)) {
        pushError(errors, `${sPath}.serviceKind`, 'INVALID_SERVICE_KIND', 'Invalid serviceKind');
      }
      if (!isNonEmptyString(s.districtId) || (districtIds.size > 0 && !districtIds.has(s.districtId))) {
        pushError(errors, `${sPath}.districtId`, 'UNKNOWN_DISTRICT_REF', `Unknown districtId "${s.districtId}"`);
      }
      checkVec3(s.localPosition, `${sPath}.localPosition`, errors);
      if (!isFiniteNumber(s.facingYawRad)) {
        pushError(errors, `${sPath}.facingYawRad`, 'INVALID_YAW', 'facingYawRad must be finite');
      }
      if (!Number.isInteger(s.floorId)) {
        pushError(errors, `${sPath}.floorId`, 'INVALID_FLOOR_ID', 'floorId must be an integer');
      }
      if (!isFiniteNumber(s.interactionRadiusM) || s.interactionRadiusM <= 0) {
        pushError(errors, `${sPath}.interactionRadiusM`, 'INVALID_RADIUS', 'interactionRadiusM must be > 0');
      }
      if (!isFiniteNumber(s.requiredClearanceM) || s.requiredClearanceM <= 0) {
        pushError(errors, `${sPath}.requiredClearanceM`, 'INVALID_CLEARANCE', 'requiredClearanceM must be > 0');
      }
    }
  }

  // Arrival sockets
  if (!Array.isArray(anchor.arrivalSockets) || anchor.arrivalSockets.length === 0) {
    pushError(errors, `${path}.arrivalSockets`, 'MISSING_ARRIVAL_SOCKETS', 'At least one arrivalSocket is required');
  } else {
    for (let i = 0; i < anchor.arrivalSockets.length; i += 1) {
      const a = anchor.arrivalSockets[i];
      const aPath = `${path}.arrivalSockets[${i}]`;
      if (!isPlainObject(a)) {
        pushError(errors, aPath, 'INVALID_ARRIVAL_SOCKET', 'ArrivalSocket must be a plain object');
        continue;
      }
      if (!isNonEmptyString(a.socketId)) {
        pushError(errors, `${aPath}.socketId`, 'MISSING_FIELD', 'socketId is required');
      }
      if (!HUB_ARRIVAL_KINDS.includes(a.arrivalKind)) {
        pushError(errors, `${aPath}.arrivalKind`, 'INVALID_ARRIVAL_KIND', 'Invalid arrivalKind');
      }
      if (!isNonEmptyString(a.districtId) || (districtIds.size > 0 && !districtIds.has(a.districtId))) {
        pushError(errors, `${aPath}.districtId`, 'UNKNOWN_DISTRICT_REF', `Unknown districtId "${a.districtId}"`);
      }
      checkVec3(a.localPosition, `${aPath}.localPosition`, errors);
      if (!isFiniteNumber(a.facingYawRad)) {
        pushError(errors, `${aPath}.facingYawRad`, 'INVALID_YAW', 'facingYawRad must be finite');
      }
      if (!Number.isInteger(a.floorId)) {
        pushError(errors, `${aPath}.floorId`, 'INVALID_FLOOR_ID', 'floorId must be an integer');
      }
      if (!isFiniteNumber(a.safeRadiusM) || a.safeRadiusM <= 0) {
        pushError(errors, `${aPath}.safeRadiusM`, 'INVALID_RADIUS', 'safeRadiusM must be > 0');
      }
      if (!isPositiveInteger(a.maxSimultaneousActors)) {
        pushError(errors, `${aPath}.maxSimultaneousActors`, 'INVALID_CAPACITY', 'maxSimultaneousActors must be >= 1');
      }
    }
  }

  // Road and harbor connection ports
  const validatePorts = (ports, listName) => {
    if (!Array.isArray(ports)) {
      pushError(errors, `${path}.${listName}`, 'INVALID_PORTS', `${listName} must be an array`);
      return;
    }
    for (let i = 0; i < ports.length; i += 1) {
      const p = ports[i];
      const pPath = `${path}.${listName}[${i}]`;
      if (!isPlainObject(p)) {
        pushError(errors, pPath, 'INVALID_CONNECTION_PORT', 'ConnectionPort must be a plain object');
        continue;
      }
      if (!isNonEmptyString(p.portId)) {
        pushError(errors, `${pPath}.portId`, 'MISSING_FIELD', 'portId is required');
      }
      if (!HUB_CONNECTION_PORT_KINDS.includes(p.portKind)) {
        pushError(errors, `${pPath}.portKind`, 'INVALID_PORT_KIND', 'Invalid portKind');
      }
      checkVec3(p.localPosition, `${pPath}.localPosition`, errors);
      checkVec3(p.outwardDirection, `${pPath}.outwardDirection`, errors);
      if (!isFiniteNumber(p.widthMeters) || p.widthMeters < 2) {
        pushError(errors, `${pPath}.widthMeters`, 'PORT_TOO_NARROW', 'ConnectionPort.widthMeters must be >= 2m');
      }
      if (!Number.isInteger(p.floorId)) {
        pushError(errors, `${pPath}.floorId`, 'INVALID_FLOOR_ID', 'floorId must be an integer');
      }
      if (!isFiniteNumber(p.blendCorridorLengthM) || p.blendCorridorLengthM <= 0) {
        pushError(errors, `${pPath}.blendCorridorLengthM`, 'INVALID_CORRIDOR', 'blendCorridorLengthM must be > 0');
      }
      if (!Number.isInteger(p.targetDomainId)) {
        pushError(errors, `${pPath}.targetDomainId`, 'INVALID_DOMAIN_ID', 'targetDomainId must be an integer');
      }
    }
  };
  validatePorts(anchor.roadPorts, 'roadPorts');
  validatePorts(anchor.harborPorts, 'harborPorts');
  if (anchor.hubTier === 'grand_freeport' && Array.isArray(anchor.harborPorts) && anchor.harborPorts.length === 0) {
    pushError(errors, `${path}.harborPorts`, 'FREEPORT_MISSING_HARBOR_PORT', 'grand_freeport requires at least one harborPort');
  }
  if (anchor.hubTier === 'grand_capital_plaza' && Array.isArray(anchor.roadPorts) && anchor.roadPorts.length === 0) {
    pushError(errors, `${path}.roadPorts`, 'CAPITAL_PLAZA_MISSING_ROAD_PORT', 'grand_capital_plaza requires at least one roadPort');
  }

  // Exhibit display sockets
  if (!Array.isArray(anchor.exhibitDisplaySockets)) {
    pushError(errors, `${path}.exhibitDisplaySockets`, 'MISSING_EXHIBIT_SOCKETS', 'exhibitDisplaySockets array is required');
  } else {
    if (
      budget &&
      isPositiveInteger(budget.minExhibitDisplaySockets) &&
      anchor.exhibitDisplaySockets.length < budget.minExhibitDisplaySockets
    ) {
      pushError(
        errors,
        `${path}.exhibitDisplaySockets`,
        'HUB_EXHIBIT_SOCKET_COUNT_TOO_LOW',
        `Hub declares ${anchor.exhibitDisplaySockets.length} exhibit socket(s), below minimum ${budget.minExhibitDisplaySockets}`
      );
    }
    for (let i = 0; i < anchor.exhibitDisplaySockets.length; i += 1) {
      const ex = anchor.exhibitDisplaySockets[i];
      const ePath = `${path}.exhibitDisplaySockets[${i}]`;
      if (!isPlainObject(ex)) {
        pushError(errors, ePath, 'INVALID_EXHIBIT_SOCKET', 'ExhibitDisplaySocket must be a plain object');
        continue;
      }
      if (!isNonEmptyString(ex.exhibitId)) {
        pushError(errors, `${ePath}.exhibitId`, 'MISSING_FIELD', 'exhibitId is required');
      }
      if (!isNonEmptyString(ex.districtId) || (districtIds.size > 0 && !districtIds.has(ex.districtId))) {
        pushError(errors, `${ePath}.districtId`, 'UNKNOWN_DISTRICT_REF', `Unknown districtId "${ex.districtId}"`);
      }
      if (!HUB_EXHIBIT_KINDS.includes(ex.displayKind)) {
        pushError(errors, `${ePath}.displayKind`, 'INVALID_EXHIBIT_KIND', 'Invalid exhibit displayKind');
      }
      checkVec3(ex.localPosition, `${ePath}.localPosition`, errors);
      if (!isFiniteNumber(ex.facingYawRad)) {
        pushError(errors, `${ePath}.facingYawRad`, 'INVALID_YAW', 'facingYawRad must be finite');
      }
      if (!Number.isInteger(ex.floorId)) {
        pushError(errors, `${ePath}.floorId`, 'INVALID_FLOOR_ID', 'floorId must be an integer');
      }
      checkAabbBounds(ex.bounds, `${ePath}.bounds`, errors);
      if (typeof ex.supportsProvenancePlaque !== 'boolean' || typeof ex.supportsVisitorInspection !== 'boolean') {
        pushError(errors, ePath, 'INVALID_BOOLEAN', 'supportsProvenancePlaque and supportsVisitorInspection must be boolean');
      }
    }
  }

  // Protected zones & camera safe zones
  if (!Array.isArray(anchor.protectedZones) || anchor.protectedZones.length === 0) {
    pushError(errors, `${path}.protectedZones`, 'MISSING_PROTECTED_ZONES', 'protectedZones must be non-empty');
  } else {
    for (let i = 0; i < anchor.protectedZones.length; i += 1) {
      const poly = anchor.protectedZones[i];
      const pPath = `${path}.protectedZones[${i}]`;
      if (!isPlainObject(poly)) {
        pushError(errors, pPath, 'INVALID_POLYGON', 'HubPolygon2D must be a plain object');
        continue;
      }
      if (!isNonEmptyString(poly.id) || !isNonEmptyString(poly.label)) {
        pushError(errors, pPath, 'MISSING_FIELD', 'HubPolygon2D requires id and label');
      }
      if (!HUB_PROTECTION_KINDS.includes(poly.protectionKind)) {
        pushError(errors, `${pPath}.protectionKind`, 'INVALID_PROTECTION_KIND', 'Invalid protectionKind');
      }
      if (
        !Array.isArray(poly.vertices) ||
        poly.vertices.length < 3 ||
        !poly.vertices.every((v) => isPlainObject(v) && isFiniteNumber(v.x) && isFiniteNumber(v.z))
      ) {
        pushError(errors, `${pPath}.vertices`, 'INVALID_POLYGON_VERTICES', 'HubPolygon2D requires at least 3 {x, z} vertices');
      }
    }
  }

  if (!Array.isArray(anchor.cameraSafeZones) || anchor.cameraSafeZones.length === 0) {
    pushError(errors, `${path}.cameraSafeZones`, 'MISSING_CAMERA_SAFE_ZONES', 'cameraSafeZones must be non-empty');
  } else {
    for (let i = 0; i < anchor.cameraSafeZones.length; i += 1) {
      checkAabbBounds(anchor.cameraSafeZones[i], `${path}.cameraSafeZones[${i}]`, errors);
    }
  }

  errors.push(...validateTextHygiene(anchor, path).errors);
  errors.push(...validateNoSmoothPrimitives(anchor, path).errors);
  return makeResult(errors);
}
