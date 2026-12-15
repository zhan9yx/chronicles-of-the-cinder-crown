/**
 * @file src/content/packs/races_classes/race_facial_expressions/index.js
 * Wave 7 Round C7 Agent 1: `pack_c7_race_facial_expressions`
 * 17 Playable Race Independent Facial Expression Metadata, 8-State Emotion Curves,
 * Legacy & C2 Alias Resolution (`resolveRaceFacialExpression`), and Grounded Micro-Voxel
 * Portrait Bust Previews for W7-A `FacialExpressionLayer3D`.
 */

import {
  RaceAndSubraceBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  EMOTION_STATE_KEYS,
  NINE_CANONICAL_POLITY_IDS,
  PUPIL_SHAPES,
  RACE_FACIAL_SPECS,
} from './raceFacialSpecs.js';
import {
  FACE_BUST_SHARED_MATERIALS,
  FACE_BUST_VOXEL_M,
  buildCraftFaceBustVisual,
  sculptRacialExpressionBust,
  sweepFaceBustFloatingVoxels,
} from './raceFaceVoxelMesher.js';
import { upgradeRaceFacialEntry } from './mastercraftPart1.js';

export { EMOTION_STATE_KEYS, PUPIL_SHAPES };

const PACK_ID = 'pack_c7_race_facial_expressions';
const PACK_DOMAIN = 'races_classes';

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

let _faceBustVisualSeq = 0;

function buildBustBodyProfile(spec) {
  const isSmall = spec.sizeTier === 'small';
  return Object.freeze({
    raceId: spec.id,
    stature: isSmall ? 1.05 : 1.78,
    shoulderWidth: isSmall ? 0.32 : 0.44,
    chestDepth: isSmall ? 0.2 : 0.25,
    waistWidth: isSmall ? 0.26 : 0.33,
    hipWidth: isSmall ? 0.28 : 0.36,
    armLength: isSmall ? 0.45 : 0.75,
    legLength: isSmall ? 0.49 : 0.88,
    headScale: isSmall ? 1.12 : 1.0,
    footPlaneY: 0,
  });
}

function buildBustSockets(spec) {
  const anat = spec.anatomyProfile;
  return Object.freeze([
    Object.freeze({
      socketId: 'head',
      parentBoneId: 'head',
      position: Object.freeze({ x: 0, y: 0.75, z: 0 }),
      rotation: IDENTITY_QUAT,
      scale: UNIT_SCALE,
      inheritScale: true,
    }),
    Object.freeze({
      socketId: 'brow.center',
      parentBoneId: 'head',
      position: Object.freeze({
        x: 0,
        y: 0.62,
        z: Number((0.12 + anat.browArchetype.ridgeForwardOffsetM).toFixed(3)),
      }),
      rotation: IDENTITY_QUAT,
      scale: UNIT_SCALE,
      inheritScale: false,
    }),
    Object.freeze({
      socketId: 'ear.L',
      parentBoneId: 'head',
      position: Object.freeze({
        x: Number((-anat.earAndHornOffsets.earTipOffsetM.x).toFixed(3)),
        y: Number((0.55 + anat.earAndHornOffsets.earTipOffsetM.y).toFixed(3)),
        z: Number(anat.earAndHornOffsets.earTipOffsetM.z.toFixed(3)),
      }),
      rotation: IDENTITY_QUAT,
      scale: UNIT_SCALE,
      inheritScale: false,
    }),
    Object.freeze({
      socketId: 'ear.R',
      parentBoneId: 'head',
      position: Object.freeze({
        x: Number(anat.earAndHornOffsets.earTipOffsetM.x.toFixed(3)),
        y: Number((0.55 + anat.earAndHornOffsets.earTipOffsetM.y).toFixed(3)),
        z: Number(anat.earAndHornOffsets.earTipOffsetM.z.toFixed(3)),
      }),
      rotation: IDENTITY_QUAT,
      scale: UNIT_SCALE,
      inheritScale: false,
    }),
  ]);
}

function buildFacialExpressionBustVisual(spec, bounds, facialExpressionMeta, ctx = {}) {
  const requestedEmotion =
    typeof ctx.emotion === 'string' && EMOTION_STATE_KEYS.includes(ctx.emotion)
      ? ctx.emotion
      : 'calm';
  const irisPresetIndex = Number.isInteger(ctx.irisPresetIndex) ? ctx.irisPresetIndex : 0;
  const lodLevel = Number.isInteger(ctx.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;

  const vol = sculptRacialExpressionBust(spec, requestedEmotion, irisPresetIndex);
  const prunedFloatingVoxels = sweepFaceBustFloatingVoxels(vol, true);
  const remainingFloatingVoxels = sweepFaceBustFloatingVoxels(vol, false);
  const solidVoxelCount = vol.countSolidVoxels();
  const { craftHandle, meshData } = buildCraftFaceBustVisual(spec.id, vol, lodLevel);

  let disposed = false;
  let scopedResourceHandle = null;

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    raceKey: spec.raceKey,
    lexiconKey: spec.lexiconKey,
    emotion: requestedEmotion,
    emotionParams: facialExpressionMeta.emotions[requestedEmotion],
    category: 'creature',
    domain: PACK_DOMAIN,
    position: { x: 0, y: 0, z: 0 },
    bounds,
    buffers: craftHandle.object3D.buffers,
    stats: craftHandle.stats,
    userData: {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: craftHandle.stats,
    },
    voxelStats: {
      gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
      voxelSizeMeters: FACE_BUST_VOXEL_M,
      solidVoxelCount,
      prunedFloatingVoxels,
      floatingVoxelCount: remainingFloatingVoxels,
      zeroFloatingVoxelsVerified: remainingFloatingVoxels === 0,
    },
    mesh: meshData,
    sharedMaterialKeys: [...FACE_BUST_SHARED_MATERIALS],
    dispose() {
      if (disposed) return;
      disposed = true;
      craftHandle.dispose();
      meshData.subMeshes.length = 0;
    },
    get disposed() {
      return disposed;
    },
  };

  const handle = {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    stats: craftHandle.stats,
    bounds: craftHandle.bounds,
    raceKey: spec.raceKey,
    emotion: requestedEmotion,
    object3D,
    mesh: meshData,
    vertexCount: meshData.vertexCount,
    distinctColors: meshData.distinctColors,
    dispose() {
      object3D.dispose();
      if (scopedResourceHandle && !scopedResourceHandle.disposed) {
        scopedResourceHandle.dispose();
      }
    },
  };

  if (ctx && ctx.scope) {
    _faceBustVisualSeq += 1;
    const handleId = `visual_${spec.id}_${requestedEmotion}_${_faceBustVisualSeq}`;
    if (typeof ctx.scope.trackDisposable === 'function') {
      scopedResourceHandle = ctx.scope.trackDisposable(object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    } else if (typeof ctx.scope.track === 'function') {
      scopedResourceHandle = ctx.scope.track(object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    }
  }

  return handle;
}

function createRaceFacialEntry(spec) {
  const i18nKey = `pack.c7.races_classes.${spec.id}.name`;
  const i18nLoreKey = `pack.c7.races_classes.${spec.id}.lore`;

  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.39, y: 0, z: -0.36 }),
    max: Object.freeze({ x: 0.39, y: 0.96, z: 0.36 }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_bust`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.28, y: 0, z: -0.24 }),
        max: Object.freeze({ x: 0.28, y: 0.88, z: 0.24 }),
      }),
    }),
  ]);

  const bodyProfile = buildBustBodyProfile(spec);
  const sockets = buildBustSockets(spec);

  const facialExpressionMeta = Object.freeze({
    entryId: spec.id,
    raceKey: spec.raceKey,
    lexiconKey: spec.lexiconKey,
    i18nKey,
    i18nLoreKey,
    aliases: spec.aliases,
    anatomyProfile: spec.anatomyProfile,
    emotions: spec.emotions,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'creature',
    domain: PACK_DOMAIN,
    baseClass: 'RaceAndSubraceBase',
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: Object.freeze({
      category: 'creature',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 160,
      declaredPrimitives: 132,
      maxVertices: 8000,
      declaredVertices: 2400,
      maxDrawCalls: 4,
      declaredDrawCalls: 2,
      sharedMaterialKeys: FACE_BUST_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: FACE_BUST_VOXEL_M,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: Object.freeze({
      recipeId: `icon_${spec.id}`,
      assetId: spec.id,
      track: 'atlas',
      projection: 'orthographic',
      geometryId: `geo_${spec.id}`,
      azimuthDeg: 28,
      elevationDeg: 18,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.86,
      safePaddingRatio: 0.08,
      tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    }),
    creatureMeta: Object.freeze({
      rigCategory: 'biped',
      sizeTier: spec.sizeTier,
      voxelSizeMeters: FACE_BUST_VOXEL_M,
      bodyProfile,
      sockets,
      colliders,
      plainNamingVerified: true,
      animateStates: EMOTION_STATE_KEYS,
    }),
    facialExpressionMeta,
    createInstance() {
      return new RaceAndSubraceBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        parentRaceId: spec.raceKey,
        dialogueTag: `[${spec.name}]`,
        voxelMorph: {
          skinHex: spec.bustMorph.skinHex,
          hairHex: spec.bustMorph.hairHex,
          eyeHex: spec.anatomyProfile.irisPresetsHex[0],
        },
      });
    },
    buildVisual(ctx = {}) {
      return buildFacialExpressionBustVisual(spec, bounds, facialExpressionMeta, ctx);
    },
  });
}

const RACE_FACIAL_ENTRIES = Object.freeze(
  RACE_FACIAL_SPECS.map((spec) => upgradeRaceFacialEntry(createRaceFacialEntry(spec)))
);

function normalizeLookupKey(raw) {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/-/g, '_');
}

const _ALIAS_TO_EXPRESSION_META = (() => {
  const map = new Map();
  for (const entry of RACE_FACIAL_ENTRIES) {
    const meta = entry.facialExpressionMeta;
    map.set(normalizeLookupKey(entry.id), meta);
    map.set(normalizeLookupKey(meta.raceKey), meta);
    map.set(normalizeLookupKey(meta.lexiconKey), meta);
    for (const alias of meta.aliases) {
      map.set(normalizeLookupKey(alias), meta);
    }
  }
  return map;
})();

/**
 * Resolves a canonical `facialExpressionMeta` descriptor for any of the 17 playable races
 * by `raceKey` (e.g. `'drow'`), `lexiconKey` (e.g. `'race.drow'`), C7 entry ID (`'c7_face_drow'`),
 * C2 race entry ID (`'c2_rc_race_underdark_drow'`), or legacy save alias (`'aasimar'`, `'goliath'`,
 * `'tabaxi'`, `'firbolg'`, `'svirfneblin'`). Returns `null` if unknown.
 */
export function resolveRaceFacialExpression(raceIdOrAlias) {
  if (typeof raceIdOrAlias !== 'string' || raceIdOrAlias.trim().length === 0) {
    return null;
  }
  const key = normalizeLookupKey(raceIdOrAlias);
  if (_ALIAS_TO_EXPRESSION_META.has(key)) {
    return _ALIAS_TO_EXPRESSION_META.get(key);
  }
  if (key.startsWith('race.')) {
    const stripped = key.slice(5);
    if (_ALIAS_TO_EXPRESSION_META.has(stripped)) {
      return _ALIAS_TO_EXPRESSION_META.get(stripped);
    }
  }
  return null;
}

export const pack = Object.freeze({
  contractVersion: 1,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['RaceAndSubraceBase']),
  lazyLoadable: true,
  entries: RACE_FACIAL_ENTRIES,
  resolveRaceFacialExpression,
  async load(scope) {
    const instances = RACE_FACIAL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loaded = Object.freeze({
      packId: PACK_ID,
      entries: RACE_FACIAL_ENTRIES,
      instances: Object.freeze(instances),
      resolveRaceFacialExpression,
      dispose() {
        disposed = true;
      },
      get disposed() {
        return disposed;
      },
    });
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(() => loaded.dispose());
    }
    return loaded;
  },
  registerInto(registry) {
    if (!registry || typeof registry.registerRace !== 'function') {
      throw new TypeError('WorldContentRegistry with registerRace() is required');
    }
    let count = 0;
    for (const entry of RACE_FACIAL_ENTRIES) {
      registry.registerRace(entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export default pack;
