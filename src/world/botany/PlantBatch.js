import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, DoubleSide,
  InstancedBufferAttribute, InstancedMesh, Matrix4, MeshDepthMaterial,
  MeshDistanceMaterial, MeshLambertMaterial, Quaternion, RGBADepthPacking,
  Vector3, Vector4,
} from 'three';
import { evaluateLayer3WaterSurfaceWaveAt } from '../InstancedMicroFoliage3D.js';
import { BufferOwnership } from '../../core/geometry/BufferOwnership.js';
import { ResourceScope } from '../../core/ResourceScope.js';
import { readSurfaceFrame, sameSurfaceFrame } from '../../core/asset_runtime/SurfaceFrame.js';
import {
  DEFAULT_SHADER_QUALITY_TIER, normalizeShaderQualityTier,
} from '../../engine/ShaderQuality.js';
import { SpatialDomainId } from '../../physics/SurfaceTypes.js';
import { skeletonFoliageAnchors } from './BranchSkeleton.js';
import {
  PLANT_BRUSH_CAPACITY, PLANT_BRUSH_SHADER, plantBrushCapacityForTier, selectPlantBrushes,
} from './PlantWind.js';

const up = new Vector3(0, 1, 0);
const identity = new Quaternion();
const vector = p => new Vector3().fromArray(p);
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const WIND_SCALAR_MAX = 1e18;
const clampWind = v => (v < -WIND_SCALAR_MAX ? -WIND_SCALAR_MAX : v > WIND_SCALAR_MAX ? WIND_SCALAR_MAX : (v === 0 ? 0 : v));
const REBOUND_EPSILON = 1e-4;
const PLANT_CUTOUT_SHADER_ID = 'plant_foliage_cutout_v1';

const CARD_KIND_BROADLEAF = 0;
const CARD_KIND_CONIFER = 1;
const CARD_KIND_SHRUB = 2;
const CARD_KIND_PAD = 3;
const CARD_KIND_BLADE = 4;

const ACCEPTED_TIER_TOKENS = new Set(['LOW', 'MEDIUM', 'HIGH', 'STANDARD', 'BALANCED']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const BATCH_OPTION_KEYS = new Set(['hybrid', 'domainId', 'scope', 'tier']);
const HYBRID_OPTION_KEYS = new Set([
  'enabled', 'tier', 'alphaTest', 'castShadow', 'maxBrushes',
  'reboundRate', 'cullTinyRadiusM', 'densityScale',
]);
const UPDATE_FRAME_KNOWN_KEYS = [
  'seconds', 'wind', 'waterSeconds', 'waterOptions', 'surfaceFrame', 'brushes', 'focus',
];
const VEC3_KEYS = new Set(['x', 'y', 'z']);

const DISPOSED_RESULT = Object.freeze({ ok: false, reason: 'disposed' });
const INVALID_ROWS_RESULT = Object.freeze({ ok: false, reason: 'invalid_rows' });
const INVALID_FRAME_RESULT = Object.freeze({ ok: false, reason: 'invalid_frame' });
const INVALID_FOCUS_RESULT = Object.freeze({ ok: false, reason: 'invalid_focus' });
const APPLIED_UPDATE_RESULT = Object.freeze({ ok: true, applied: true });
const UNCHANGED_UPDATE_RESULT = Object.freeze({ ok: true, applied: false });
const EMPTY_ARRAY = Object.freeze([]);

const clampF32 = v => (v < -3.4e38 ? -3.4e38 : v > 3.4e38 ? 3.4e38 : (v === 0 ? 0 : v));
const isScalar = n => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= 1e18;
const isVec3Array = v => Array.isArray(v) && v.length === 3 && isScalar(v[0]) && isScalar(v[1]) && isScalar(v[2]);

// Single shared silhouette cutout snippet injected identically into the color,
// depth-shadow (MeshDepthMaterial), and distance-shadow (MeshDistanceMaterial)
// fragment shaders so foliage shadows match the visible alpha-tested edges.
const PLANT_CUTOUT_GLSL = `
float plantFoliageMask(vec2 uv, float kind) {
  vec2 p = uv * 2.0 - 1.0;
  float r = length(p);
  float a = r > 0.0001 ? atan(p.y, p.x) : 0.0;
  if (kind > 3.5) {
    float v = clamp(uv.y, 0.0, 1.0);
    float taper = max(0.08, 1.0 - v * 0.85);
    return (1.0 - smoothstep(0.92, 1.02, abs(p.x) / taper)) * (1.0 - smoothstep(0.97, 1.0, v));
  }
  if (kind > 2.5) {
    float notch = smoothstep(0.14, 0.34, abs(a));
    return (1.0 - smoothstep(0.82, 0.98, r)) * notch;
  }
  if (kind > 1.5) {
    float lobes = 0.72 + 0.22 * cos(a * 7.0) + 0.08 * sin(a * 11.0 + 1.1);
    float holes = smoothstep(0.18, 0.36, abs(sin(p.x * 6.5) * cos(p.y * 6.5)) + (1.0 - r) * 0.45);
    return (1.0 - smoothstep(lobes - 0.14, lobes + 0.08, r)) * holes;
  }
  if (kind > 0.5) {
    float v = clamp(uv.y, 0.0, 1.0);
    float halfW = (1.0 - v * 0.78) * (0.68 + 0.32 * sin(v * 31.4159));
    float tip = 1.0 - smoothstep(0.92, 1.0, v);
    float base = smoothstep(0.0, 0.06, v);
    return (1.0 - smoothstep(halfW - 0.12, halfW + 0.06, abs(p.x))) * tip * base;
  }
  float v = clamp(uv.y, 0.0, 1.0);
  float lobes = 0.70 + 0.24 * cos(a * 5.0 - 1.570796) + 0.08 * cos(a * 10.0);
  float edge = 1.0 - smoothstep(lobes - 0.14, lobes + 0.08, r);
  float innerGap = smoothstep(0.08, 0.22, abs(sin(a * 5.0)) + (1.0 - r * 0.75) + (1.0 - v) * 0.12);
  return edge * innerGap;
}
`;

let crossedCardTemplate = null;
let bladeRibbonTemplate = null;

function pushNormalized3(out, x, y, z) {
  const len = Math.hypot(x, y, z) || 1;
  out.push(x / len, y / len, z / len);
}

// Three intersecting quads (1 horizontal + 2 orthogonal slightly tilted along
// the branch axis) = 6 triangles, 12 vertices. Plane 0 stays flat at y=0 so
// floating lily pads collapse planes 1 and 2 to degenerate zero-area triangles.
function getCrossedCardTemplate() {
  if (crossedCardTemplate) return crossedCardTemplate;
  const pos = [];
  const norm = [];
  const uv = [];
  const plane = [];
  const idx = [];
  const tilt = 0.26;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);

  const addQuad = (corners, planeId) => {
    const base = pos.length / 3;
    const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let i = 0; i < 4; i += 1) {
      const [x, y, z] = corners[i];
      pos.push(x, y, z);
      pushNormalized3(norm, x * 0.7, y * 0.7 + 0.45, z * 0.7);
      uv.push(uvs[i][0], uvs[i][1]);
      plane.push(planeId);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  addQuad([
    [-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5],
  ], 0);
  addQuad([
    [-0.5, -0.5 * ct, -0.5 * st], [0.5, -0.5 * ct, -0.5 * st],
    [0.5, 0.5 * ct, 0.5 * st], [-0.5, 0.5 * ct, 0.5 * st],
  ], 1);
  addQuad([
    [-0.5 * st, -0.5 * ct, -0.5], [-0.5 * st, -0.5 * ct, 0.5],
    [0.5 * st, 0.5 * ct, 0.5], [0.5 * st, 0.5 * ct, -0.5],
  ], 2);

  crossedCardTemplate = Object.freeze({
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    uvs: new Float32Array(uv),
    planes: new Float32Array(plane),
    indices: new Uint16Array(idx),
  });
  return crossedCardTemplate;
}

// Narrow arched tapered ribbon anchored at y=0 (root/joint base) = 5 triangles, 7 vertices.
function getBladeRibbonTemplate() {
  if (bladeRibbonTemplate) return bladeRibbonTemplate;
  const levels = [
    { y: 0.0, hw: 0.5, z: 0.0 },
    { y: 0.35, hw: 0.43, z: 0.05 },
    { y: 0.72, hw: 0.25, z: 0.14 },
  ];
  const pos = [];
  const norm = [];
  const uv = [];
  for (const lv of levels) {
    pos.push(-lv.hw, lv.y, lv.z, lv.hw, lv.y, lv.z);
    pushNormalized3(norm, -0.22, 0.32 + lv.y * 0.45, 0.85);
    pushNormalized3(norm, 0.22, 0.32 + lv.y * 0.45, 0.85);
    uv.push(0, lv.y, 1, lv.y);
  }
  pos.push(0, 1.0, 0.25);
  pushNormalized3(norm, 0, 0.78, 0.62);
  uv.push(0.5, 1.0);
  const idx = [
    0, 1, 3, 0, 3, 2,
    2, 3, 5, 2, 5, 4,
    4, 5, 6,
  ];
  bladeRibbonTemplate = Object.freeze({
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    uvs: new Float32Array(uv),
    indices: new Uint16Array(idx),
  });
  return bladeRibbonTemplate;
}

function createBankGeometry({ bank, capacity, hybrid }) {
  let geometry;
  if (bank === 'solid') {
    geometry = new BoxGeometry();
  } else if (bank === 'foliage') {
    const tpl = getCrossedCardTemplate();
    geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(tpl.positions), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array(tpl.normals), 3));
    const uvArray = new Float32Array(tpl.uvs);
    geometry.setAttribute('uv', new BufferAttribute(uvArray, 2));
    // Alias shared UV buffer under aPlantUv so depth/distance shaders never depend on USE_UV.
    geometry.setAttribute('aPlantUv', new BufferAttribute(uvArray, 2));
    geometry.setAttribute('aPlantPlane', new BufferAttribute(new Float32Array(tpl.planes), 1));
    geometry.setIndex(new BufferAttribute(new Uint16Array(tpl.indices), 1));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  } else {
    const tpl = getBladeRibbonTemplate();
    geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(tpl.positions), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array(tpl.normals), 3));
    const uvArray = new Float32Array(tpl.uvs);
    geometry.setAttribute('uv', new BufferAttribute(uvArray, 2));
    geometry.setAttribute('aPlantUv', new BufferAttribute(uvArray, 2));
    geometry.setIndex(new BufferAttribute(new Uint16Array(tpl.indices), 1));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  }
  const baseSize = hybrid ? 4 : 3;
  geometry.setAttribute('aPlantWind', new InstancedBufferAttribute(new Float32Array(capacity * 4), 4));
  geometry.setAttribute('aPlantSite', new InstancedBufferAttribute(new Float32Array(capacity * 4), 4));
  geometry.setAttribute('aPlantBase', new InstancedBufferAttribute(new Float32Array(capacity * baseSize), baseSize));
  if (bank !== 'solid') {
    geometry.setAttribute('aPlantCard', new InstancedBufferAttribute(new Float32Array(capacity * 2), 2));
  }
  return geometry;
}

function measureBankBytes(mesh) {
  if (!mesh?.geometry) return 0;
  const seen = new Set();
  let bytes = 0;
  const add = attr => {
    const buf = attr?.array?.buffer;
    if (buf && !seen.has(buf)) {
      seen.add(buf);
      bytes += buf.byteLength;
    }
  };
  for (const attr of Object.values(mesh.geometry.attributes)) add(attr);
  add(mesh.geometry.index);
  add(mesh.instanceMatrix);
  add(mesh.instanceColor);
  return bytes;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function assertPlainRecord(value, allowedKeys, label) {
  if (!isPlainRecord(value)) throw new TypeError('Invalid ' + label);
  const out = {};
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key) || !allowedKeys.has(key)) {
      throw new TypeError('Invalid ' + label + ' field: ' + String(key));
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
      throw new TypeError('Invalid ' + label + ' descriptor: ' + key);
    }
    out[key] = desc.value;
  }
  return out;
}

function parseTierOption(raw, fallback) {
  if (raw === undefined) return fallback;
  if (typeof raw !== 'string') throw new TypeError('Invalid plant batch tier');
  const trimmed = raw.trim();
  if (!trimmed || !ACCEPTED_TIER_TOKENS.has(trimmed.toUpperCase())) {
    throw new TypeError('Invalid plant batch tier');
  }
  return normalizeShaderQualityTier(trimmed);
}

function parseBatchOptions(options) {
  const defaults = {
    hybrid: false,
    tier: DEFAULT_SHADER_QUALITY_TIER,
    alphaTest: 0.45,
    castShadow: true,
    maxBrushes: PLANT_BRUSH_CAPACITY,
    reboundRate: 6.0,
    cullTinyRadiusM: 0.06,
    densityScale: 1.0,
    domainId: SpatialDomainId.OVERWORLD,
    scope: null,
  };
  if (options === undefined) return defaults;
  const rec = assertPlainRecord(options, BATCH_OPTION_KEYS, 'plant batch options');
  if (rec.domainId !== undefined) {
    if (typeof rec.domainId !== 'number' || !Number.isSafeInteger(rec.domainId)) {
      throw new TypeError('Invalid plant batch domainId');
    }
    defaults.domainId = rec.domainId === 0 ? 0 : rec.domainId;
  }
  if (rec.scope !== undefined) {
    if (!rec.scope || typeof rec.scope.retain !== 'function' || typeof rec.scope.onDispose !== 'function') {
      throw new TypeError('Invalid plant batch scope');
    }
    defaults.scope = rec.scope;
  }
  defaults.tier = parseTierOption(rec.tier, defaults.tier);

  if (rec.hybrid === undefined || rec.hybrid === false) return defaults;
  if (rec.hybrid === true) {
    defaults.hybrid = true;
    return defaults;
  }
  const h = assertPlainRecord(rec.hybrid, HYBRID_OPTION_KEYS, 'hybrid plant batch options');
  if (h.enabled !== undefined && typeof h.enabled !== 'boolean') {
    throw new TypeError('Invalid hybrid.enabled');
  }
  if (h.enabled === false) return defaults;
  defaults.hybrid = true;
  defaults.tier = parseTierOption(h.tier, defaults.tier);
  if (h.alphaTest !== undefined) {
    if (typeof h.alphaTest !== 'number' || !Number.isFinite(h.alphaTest) || h.alphaTest <= 0 || h.alphaTest >= 1) {
      throw new TypeError('Invalid hybrid.alphaTest');
    }
    defaults.alphaTest = h.alphaTest;
  }
  if (h.castShadow !== undefined) {
    if (typeof h.castShadow !== 'boolean') throw new TypeError('Invalid hybrid.castShadow');
    defaults.castShadow = h.castShadow;
  }
  if (h.maxBrushes !== undefined) {
    if (typeof h.maxBrushes !== 'number' || !Number.isSafeInteger(h.maxBrushes) ||
        h.maxBrushes < 0 || h.maxBrushes > PLANT_BRUSH_CAPACITY) {
      throw new TypeError('Invalid hybrid.maxBrushes');
    }
    defaults.maxBrushes = h.maxBrushes;
  }
  if (h.reboundRate !== undefined) {
    if (typeof h.reboundRate !== 'number' || !Number.isFinite(h.reboundRate) || h.reboundRate <= 0) {
      throw new TypeError('Invalid hybrid.reboundRate');
    }
    defaults.reboundRate = h.reboundRate;
  }
  if (h.cullTinyRadiusM !== undefined) {
    if (typeof h.cullTinyRadiusM !== 'number' || !Number.isFinite(h.cullTinyRadiusM) || h.cullTinyRadiusM < 0) {
      throw new TypeError('Invalid hybrid.cullTinyRadiusM');
    }
    defaults.cullTinyRadiusM = h.cullTinyRadiusM;
  }
  if (h.densityScale !== undefined) {
    if (typeof h.densityScale !== 'number' || !Number.isFinite(h.densityScale) ||
        h.densityScale < 0 || h.densityScale > 1) {
      throw new TypeError('Invalid hybrid.densityScale');
    }
    defaults.densityScale = h.densityScale;
  }
  return defaults;
}

function normalizeLod(lod, hybrid) {
  if (lod === 0 || lod === 'near') return 0;
  if (lod === 1 || lod === 'mid') return 1;
  if (lod === 2 || lod === 'far') return 2;
  if (lod === 3 || lod === 'culled') return hybrid ? 3 : 2;
  return lod ? 1 : 0;
}

function readPlainVec3(value) {
  if (!isPlainRecord(value)) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length !== 3) return null;
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key) || !VEC3_KEYS.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) return null;
    if (!isScalar(desc.value)) return null;
  }
  return { x: value.x === 0 ? 0 : value.x, y: value.y === 0 ? 0 : value.y, z: value.z === 0 ? 0 : value.z };
}

function readUpdateFrame(frame) {
  if (frame === null || typeof frame !== 'object' || Array.isArray(frame)) return INVALID_FRAME_RESULT;
  const proto = Object.getPrototypeOf(frame);
  if (proto !== Object.prototype && proto !== null) return INVALID_FRAME_RESULT;
  for (const key of Reflect.ownKeys(frame)) {
    if (typeof key === 'string' && DANGEROUS_KEYS.has(key)) {
      return Object.freeze({ ok: false, reason: 'dangerous_property' });
    }
  }
  const out = {};
  for (const key of UPDATE_FRAME_KNOWN_KEYS) {
    if (!Object.hasOwn(frame, key)) continue;
    const desc = Object.getOwnPropertyDescriptor(frame, key);
    if (!desc || !Object.hasOwn(desc, 'value')) {
      return Object.freeze({ ok: false, reason: 'accessor_property' });
    }
    out[key] = desc.value;
  }
  return out;
}

function basisQuaternion(right, axis, forward, spinRad) {
  const m = new Matrix4().makeBasis(
    new Vector3(right[0], right[1], right[2]),
    new Vector3(axis[0], axis[1], axis[2]),
    new Vector3(forward[0], forward[1], forward[2])
  );
  const q = new Quaternion().setFromRotationMatrix(m);
  if (spinRad) q.multiply(new Quaternion().setFromAxisAngle(up, spinRad));
  return q;
}

// Legacy solid-box path: preserved intact when `options.hybrid` is not enabled.
// A placement has no render node per twig or leaf. All branches, fruit and
// pads are instances of the same solid cell. Keep voxels local until packing.
function cells(row) {
  const { plant, lod, stage } = row;
  const { habit, fit, yaw, species, colors: [wood, leaf, tip] } = plant;
  const { segments, clusters } = plant.skeleton(lod);
  const transform = new Matrix4().makeRotationY(yaw).setPosition(vector(fit.at));
  const parts = [];
  function box(center, size, color, gain = 1, rotation = identity) {
    const matrix = new Matrix4().compose(center, rotation, size).premultiply(transform);
    parts.push({ matrix, color: new Color(color).multiplyScalar(gain), brush: 0, cardKind: 0 });
  }
  for (const s of segments) {
    const a = vector(s.from), b = vector(s.to);
    // A shelf fungus grows out of the bark without a spoke across the bore.
    if (species === 'log' && s.id.startsWith('shelf:') && !s.id.includes('/')) a.lerp(b, 0.8);
    const axis = b.clone().sub(a);
    const length = axis.length(), width = s.radiusM * 2;
    const q = new Quaternion().setFromUnitVectors(up, axis.normalize());
    const center = a.clone().lerp(b, 0.5);
    if (habit.form === 'log' && s.id.startsWith('wood:')) {
      // An annular shell runs through both open ends. Face-adjacent staves
      // overlap slightly so a tilted cut never leaves disconnected end caps.
      for (let i = 0; i < 8; i++) {
        const rot = q.clone().multiply(new Quaternion().setFromAxisAngle(up, i * Math.PI / 4));
        const mid = new Vector3(0, 0, width * 0.39).applyQuaternion(rot).add(center);
        box(mid, new Vector3(width * 0.44, length + 0.003, width * 0.22), wood, 0.74 + 0.08 * (i % 4), rot);
        for (const end of [s.id === 'wood:0' ? -1 : 0, s.id === 'wood:end' ? 1 : 0]) if (end) {
          const rim = mid.clone().addScaledVector(axis, end * length * 0.5);
          box(rim, new Vector3(width * 0.38, 0.012, width * 0.145), leaf, 0.75 + 0.06 * (i % 4), rot);
        }
      }
    } else {
      const root = s.id.startsWith('root:');
      box(center, new Vector3(width, length, width), wood, root ? 0.68 : 0.94, q);
    }
    if (s.id === 'trunk:1' && species === 'spruce' && stage === 'ready') {
      const sap = a.clone().lerp(b, Math.min(0.7, 0.54 / length));
      sap.z += s.radiusM;
      box(sap, new Vector3(0.055, 0.1, 0.048), 0xda8832, 1.08);
      box(sap.clone().add(new Vector3(-0.016, 0.023, 0.023)), new Vector3(0.024, 0.047, 0.018), 0xffcb6a);
    }
    if (stage === 'cut' && (s.id === 'trunk:1' || (species === 'log' && s.id === 'wood:1'))) {
      const bark = center.clone().add(new Vector3(0, 0, s.radiusM));
      box(bark, new Vector3(width * 0.78, Math.min(length, 0.085), 0.042), 0xd89c57, 1, q);
    }
    if (habit.form === 'stump' && s.id === 'wood:end') {
      for (let i = 0; i < 5; i++) {
        const rim = b.clone().addScaledVector(up, 0.003 * i);
        const w = width * (0.92 - i * 0.16);
        box(rim, new Vector3(w, 0.012, w), i % 2 ? leaf : tip, 0.87);
      }
    }
    if (species === 'spruce' && s.id.startsWith('branch:') && !s.id.includes('/twig:')) {
      // Needles fill the length of each bough. Thin tips still expose sky
      // between whorls, including when the fine sprays drop out at distance.
      const radius = Math.max(0.26, Math.min(length * 0.67, 0.47)) * (s.id.includes('/fork:') ? 0.65 : 1);
      const mid = center.clone().addScaledVector(up, 0.035);
      box(mid, new Vector3(radius * 1.65, length * 1.18, radius), leaf, 0.72, q);
      if (!lod) {
        box(mid.addScaledVector(up, radius * 0.38), new Vector3(radius * 1.35, length, radius * 0.74), tip, 0.91, q);
      }
    }
    if (species === 'spruce' && (s.id === 'leader' ||
        (s.id.startsWith('trunk:') && a.y > habit.heightM * 0.55))) {
      const w = Math.min(0.88, habit.radiusM * 0.32) * Math.max(0.32, 1 - (a.y / habit.heightM - 0.55) * 1.38);
      box(center, new Vector3(w, length * 1.06, w), leaf, 0.77, q);
      box(a.clone().lerp(b, 0.28), new Vector3(w * 1.45, length * 0.48, w * 1.35), leaf, 0.94, q);
    }
    if (species === 'cattail' && s.parentId === null) {
      const angle = Math.atan2(s.from[2], s.from[0]);
      for (let i = 0; i < (lod ? 2 : 4); i++) {
        const theta = angle + i * 2.4;
        const end = new Vector3(Math.cos(theta) * 0.13, length * (1.05 + i * 0.14), Math.sin(theta) * 0.13);
        const orientation = new Quaternion().setFromUnitVectors(up, end.clone().normalize());
        const size = new Vector3(0.027, end.length(), 0.014);
        box(a.clone().addScaledVector(end, 0.5), size, leaf, 0.76 + 0.13 * i, orientation);
      }
    }
  }
  for (const [i, c] of clusters.entries()) {
    const at = vector(c.at), size = vector(c.radii).multiplyScalar(2);
    const pad = habit.form === 'floating' && c.at[1] === 0;
    const accent = (species === 'cattail' && !c.segmentId.includes('/blade:')) || (habit.form === 'floating' && !pad);
    if (habit.form === 'tree') size.multiplyScalar(species === 'spruce' ? 1.14 : 1.38);
    if (pad) size.y *= 1.5;
    box(at, size.clone().multiply(new Vector3(0.8, 1, 0.8)), accent ? tip : leaf, 0.78 + 0.06 * (i % 5));
    if (pad || !lod) {
      box(at, size.clone().multiply(new Vector3(1, 0.65, 0.62)), accent ? tip : leaf);
      box(at, size.clone().multiply(new Vector3(0.62, 0.66, 1)), accent ? tip : leaf, 1.12);
    }
    if (habit.form === 'tree') {
      const high = at.clone().add(new Vector3(0.09 * size.x, 0.35 * size.y, 0.05 * size.z));
      box(high, size.clone().multiply(new Vector3(0.63, 0.48, 0.64)), tip);
      if (!lod) box(at.clone().add(new Vector3(-0.3 * size.x, -0.22 * size.y, 0)),
        size.clone().multiply(new Vector3(0.6, 0.46, 0.95)), leaf, 0.56);
    }
    if (species === 'cattail' && accent && stage === 'ready') {
      box(at.clone().addScaledVector(up, size.y * 0.43),
        new Vector3(size.x * 0.68, size.y * 0.31, size.z * 0.68), 0xe7be62);
    }
    if (species === 'lily' && !pad) {
      for (let j = 0; j < 6; j++) {
        const rot = new Quaternion().setFromAxisAngle(up, Math.PI * j / 3);
        const outer = new Vector3(0, 0, size.z * 0.45).applyQuaternion(rot).add(at);
        box(outer, new Vector3(0.026, 0.016, size.z * 0.5), tip, 0.84 + 0.08 * (j % 3), rot);
      }
    }
    if (habit.form === 'shrub' && stage !== 'spent' && (i % 2 === 0 || !lod)) {
      const berry = species === 'bramble';
      const end = at.clone().add(new Vector3(size.x * 0.23, size.y * (berry ? -0.47 : 0.48), size.z * 0.3));
      box(end, berry ? new Vector3(0.049, 0.068, 0.046) : new Vector3(0.055, 0.025, 0.058), tip);
    }
  }
  return { solid: parts, foliage: [], blade: [] };
}

function segmentBrushResponse(form, id) {
  if (form === 'reed') return 0.85;
  if (form === 'tree' && id.includes('/twig:')) return 0.35;
  return 0;
}

function keepFarSegment(form, id, branchCount) {
  if (id.startsWith('root:')) return false;
  if (id.includes('/twig:') || id.includes('/fork:') || id.includes('/tip') || id.includes('/spur') ||
      id.includes('/blade:') || id.includes('/bud')) {
    return false;
  }
  if (form === 'reed' && branchCount > 6 && id.startsWith('stem:')) {
    const idx = Number.parseInt(id.slice(5), 10);
    return Number.isInteger(idx) && idx % 2 === 0;
  }
  return true;
}

// Hybrid solid-skeleton + branch-oriented crossed foliage cards + narrow blade
// ribbons. Never mutates `plant`, its skeleton, roots, colliders, or site.
function hybridCells(row, lod, config) {
  if (lod >= 3) return { solid: [], foliage: [], blade: [] };
  const { plant, stage } = row;
  const { habit, fit, yaw, species, colors: [wood, leaf, tip] } = plant;
  const skeleton = plant.skeleton(lod === 0 ? 0 : 1);
  if (!skeleton || !Array.isArray(skeleton.segments)) {
    return { solid: [], foliage: [], blade: [] };
  }
  const { segments } = skeleton;
  const transform = new Matrix4().makeRotationY(yaw).setPosition(vector(fit.at));
  const cover = Math.max(0, Math.min(1, habit.leafDensity * config.densityScale));
  const leafColor = new Color(leaf);
  const tipColor = new Color(tip);
  const farCrownColor = leafColor.clone().lerp(tipColor, 0.30);
  const midCrownColor = leafColor.clone().lerp(tipColor, 0.20);
  const solid = [];
  const foliage = [];
  const blade = [];

  const pushPart = (list, center, size, color, gain, rotation, brush, cardKind) => {
    const matrix = new Matrix4().compose(center, rotation, size).premultiply(transform);
    const col = (color instanceof Color ? color.clone() : new Color(color)).multiplyScalar(gain);
    list.push({ matrix, color: col, brush, cardKind });
  };
  const box = (center, size, color, gain = 1, rotation = identity, brush = 0) =>
    pushPart(solid, center, size, color, gain, rotation, brush, 0);
  const card = (center, size, color, gain, rotation, brush, cardKind) =>
    pushPart(foliage, center, size, color, gain, rotation, brush, cardKind);
  const ribbon = (basePos, size, color, gain, rotation, brush) =>
    pushPart(blade, basePos, size, color, gain, rotation, brush, CARD_KIND_BLADE);

  for (const s of segments) {
    if (lod === 2 && !keepFarSegment(habit.form, s.id, habit.branchCount)) continue;
    const a = vector(s.from), b = vector(s.to);
    if (species === 'log' && s.id.startsWith('shelf:') && !s.id.includes('/')) a.lerp(b, 0.8);
    const axis = b.clone().sub(a);
    const length = axis.length();
    if (!(length > 1e-8)) continue;
    const width = s.radiusM * 2;
    const q = new Quaternion().setFromUnitVectors(up, axis.normalize());
    const center = a.clone().lerp(b, 0.5);
    if (habit.form === 'log' && s.id.startsWith('wood:')) {
      for (let i = 0; i < 8; i++) {
        const rot = q.clone().multiply(new Quaternion().setFromAxisAngle(up, i * Math.PI / 4));
        const mid = new Vector3(0, 0, width * 0.39).applyQuaternion(rot).add(center);
        box(mid, new Vector3(width * 0.44, length + 0.003, width * 0.22), wood, 0.74 + 0.08 * (i % 4), rot, 0);
        for (const end of [s.id === 'wood:0' ? -1 : 0, s.id === 'wood:end' ? 1 : 0]) if (end) {
          const rim = mid.clone().addScaledVector(axis, end * length * 0.5);
          box(rim, new Vector3(width * 0.38, 0.012, width * 0.145), leaf, 0.75 + 0.06 * (i % 4), rot, 0);
        }
      }
    } else {
      const root = s.id.startsWith('root:');
      const brush = segmentBrushResponse(habit.form, s.id);
      box(center, new Vector3(width, length, width), wood, root ? 0.68 : 0.94, q, brush);
    }
    if (s.id === 'trunk:1' && species === 'spruce' && stage === 'ready') {
      const sap = a.clone().lerp(b, Math.min(0.7, 0.54 / length));
      sap.z += s.radiusM;
      box(sap, new Vector3(0.055, 0.1, 0.048), 0xda8832, 1.08, identity, 0);
      box(sap.clone().add(new Vector3(-0.016, 0.023, 0.023)), new Vector3(0.024, 0.047, 0.018), 0xffcb6a, 1, identity, 0);
    }
    if (stage === 'cut' && (s.id === 'trunk:1' || (species === 'log' && s.id === 'wood:1'))) {
      const bark = center.clone().add(new Vector3(0, 0, s.radiusM));
      box(bark, new Vector3(width * 0.78, Math.min(length, 0.085), 0.042), 0xd89c57, 1, q, 0);
    }
    if (habit.form === 'stump' && s.id === 'wood:end') {
      for (let i = 0; i < 5; i++) {
        const rim = b.clone().addScaledVector(up, 0.003 * i);
        const w = width * (0.92 - i * 0.16);
        box(rim, new Vector3(w, 0.012, w), i % 2 ? leaf : tip, 0.87, identity, 0);
      }
    }
    // Conifer needle sprays obey profile leafDensity and align with the bough axis.
    if (cover > 0 && species === 'spruce' && s.id.startsWith('branch:') && !s.id.includes('/twig:')) {
      if (lod === 0 || (lod === 1 && (cover >= 0.35 || !s.id.includes('/fork:')))) {
        const radius = Math.max(0.26, Math.min(length * 0.67, 0.47)) * (s.id.includes('/fork:') ? 0.65 : 1);
        const mid = center.clone().addScaledVector(up, 0.03);
        const span = 0.72 + 0.28 * cover;
        card(mid, new Vector3(radius * 1.55 * span, length * 1.15, radius * 1.15 * span),
          leafColor, 0.76, q, 0.45, CARD_KIND_CONIFER);
        if (lod === 0 && cover >= 0.55) {
          card(mid.clone().addScaledVector(up, radius * 0.32),
            new Vector3(radius * 1.25 * span, length * 0.92, radius * 0.9 * span),
            tipColor, 0.92, q.clone().multiply(new Quaternion().setFromAxisAngle(up, 0.52)),
            0.5, CARD_KIND_CONIFER);
        }
      }
    }
    if (cover > 0 && species === 'spruce' && (s.id === 'leader' ||
        (lod < 2 && s.id.startsWith('trunk:') && a.y > habit.heightM * 0.55))) {
      const w = Math.min(0.88, habit.radiusM * 0.32) * Math.max(0.32, 1 - (a.y / habit.heightM - 0.55) * 1.38);
      card(center, new Vector3(w * 1.25, length * 1.08, w * 1.25),
        leafColor, 0.80, q, 0.4, CARD_KIND_CONIFER);
      if (lod === 0 && cover >= 0.5) {
        card(a.clone().lerp(b, 0.28), new Vector3(w * 1.48, length * 0.58, w * 1.48),
          tipColor, 0.94, q.clone().multiply(new Quaternion().setFromAxisAngle(up, 0.78)),
          0.45, CARD_KIND_CONIFER);
      }
    }
    // Reed basal blades use narrow tapered ribbons anchored at the fitted root base.
    if (cover > 0 && lod < 2 && species === 'cattail' && s.parentId === null) {
      const baseCount = lod === 0 ? 4 : 2;
      const count = Math.max(1, Math.round(baseCount * cover));
      const angle = Math.atan2(s.from[2], s.from[0]);
      for (let i = 0; i < count; i++) {
        const theta = angle + i * 2.4;
        const end = new Vector3(Math.cos(theta) * 0.14, length * (1.02 + i * 0.13), Math.sin(theta) * 0.14);
        const dir = end.clone().normalize();
        const orientation = new Quaternion().setFromUnitVectors(up, dir);
        orientation.multiply(new Quaternion().setFromAxisAngle(up, theta));
        const size = new Vector3(0.036, end.length(), 0.18 + 0.05 * i);
        ribbon(a.clone(), size, leafColor, 0.78 + 0.11 * i, orientation, 1.0);
      }
    }
  }

  const anchors = skeletonFoliageAnchors(skeleton, { merge: lod === 2 });
  if (!Array.isArray(anchors)) return { solid, foliage, blade };

  for (const anchor of anchors) {
    const i = anchor.index;
    const at = vector(anchor.at);
    const size = vector(anchor.radii).multiplyScalar(2);
    const maxR = Math.max(anchor.radii[0], anchor.radii[1], anchor.radii[2]);
    const isPad = habit.form === 'floating' && Math.abs(anchor.at[1]) < 1e-4 && anchor.leafKind !== 'bloom';
    const isBloom = habit.form === 'floating' && !isPad;
    const isShelf = habit.form === 'log' || habit.form === 'stump' || anchor.leafKind === 'shelf';
    const isBlade = species === 'cattail' && anchor.leafKind === 'blade';
    const isCattailHead = species === 'cattail' && !isBlade;
    const isTwig = anchor.leafKind === 'twig';

    if (lod === 2 && !isShelf && !isBloom && !isCattailHead && maxR < config.cullTinyRadiusM) {
      continue;
    }

    if (isShelf) {
      box(at, size.clone().multiply(new Vector3(0.85, 1, 0.85)), leaf, 0.78 + 0.06 * (i % 5), identity, 0);
      continue;
    }

    if (isBloom) {
      box(at, size.clone().multiply(new Vector3(0.75, 0.9, 0.75)), tip, 0.88 + 0.04 * (i % 3), identity, 0);
      if (species === 'lily' && lod < 2) {
        const petals = lod === 0 ? 6 : 3;
        for (let j = 0; j < petals; j++) {
          const rot = new Quaternion().setFromAxisAngle(up, Math.PI * 2 * j / petals);
          const outer = new Vector3(0, 0, size.z * 0.45).applyQuaternion(rot).add(at);
          box(outer, new Vector3(0.026, 0.016, size.z * 0.5), tip, 0.84 + 0.08 * (j % 3), rot, 0);
        }
      }
      continue;
    }

    if (isCattailHead) {
      box(at, size.clone().multiply(new Vector3(0.8, 1, 0.8)), tip, 0.82 + 0.05 * (i % 4), identity, 0.85);
      if (stage === 'ready') {
        box(at.clone().addScaledVector(up, size.y * 0.43),
          new Vector3(size.x * 0.68, size.y * 0.31, size.z * 0.68), 0xe7be62, 1, identity, 0.85);
      }
      continue;
    }

    if (isBlade) {
      if (cover <= 0 || lod === 2) continue;
      const q = basisQuaternion(anchor.right, anchor.axis, anchor.forward, i * GOLDEN_ANGLE);
      const bladeSize = new Vector3(Math.max(0.028, size.x * 1.4), Math.max(0.18, size.y * 1.9), 0.16);
      ribbon(at, bladeSize, leafColor, 0.82 + 0.07 * (i % 4), q, 1.0);
      continue;
    }

    if (isPad) {
      if (cover <= 0) continue;
      const rot = new Quaternion().setFromAxisAngle(up, i * GOLDEN_ANGLE);
      const padSize = new Vector3(size.x * 1.12, Math.max(size.y, 0.02), size.z * 1.12);
      card(at, padSize, leafColor, 0.84 + 0.06 * (i % 4), rot, 0, CARD_KIND_PAD);
      continue;
    }

    if (habit.form === 'shrub' && stage !== 'spent' && lod < 2 && (i % 2 === 0 || lod === 0)) {
      const berry = species === 'bramble';
      const end = at.clone().add(new Vector3(size.x * 0.23, size.y * (berry ? -0.47 : 0.48), size.z * 0.3));
      box(end, berry ? new Vector3(0.049, 0.068, 0.046) : new Vector3(0.055, 0.025, 0.058), tip, 1, identity, 0);
    }

    if (cover <= 0) continue;

    const q = basisQuaternion(anchor.right, anchor.axis, anchor.forward, i * GOLDEN_ANGLE);
    const gain = 0.80 + 0.06 * (i % 5);
    if (habit.form === 'tree') {
      const cardKind = species === 'spruce' ? CARD_KIND_CONIFER : CARD_KIND_BROADLEAF;
      if (lod === 0) {
        const s0 = size.clone().multiplyScalar(species === 'spruce' ? 1.0 : 1.05);
        card(at, s0, leafColor, gain, q, 0.5, cardKind);
        if (!isTwig && cover >= 0.55) {
          const high = at.clone().add(new Vector3(0.08 * s0.x, 0.22 * s0.y, 0.05 * s0.z));
          const q2 = q.clone().multiply(new Quaternion().setFromAxisAngle(up, GOLDEN_ANGLE * 0.5));
          card(high, s0.clone().multiplyScalar(0.78), tipColor, 0.96, q2, 0.55, cardKind);
        }
      } else if (lod === 1) {
        const s1 = size.clone().multiplyScalar(species === 'spruce' ? 1.16 : 1.38);
        card(at, s1, midCrownColor, gain + 0.06, q, 0.45, cardKind);
      } else {
        const s2 = size.clone().multiplyScalar(1.12);
        card(at, s2, farCrownColor, 0.94, q, 0.35, cardKind);
      }
    } else {
      if (lod === 0) {
        card(at, size, leafColor, gain, q, 0.85, CARD_KIND_SHRUB);
        if (!isTwig && cover >= 0.65) {
          const high = at.clone().addScaledVector(up, size.y * 0.18);
          const q2 = q.clone().multiply(new Quaternion().setFromAxisAngle(up, GOLDEN_ANGLE * 0.5));
          card(high, size.clone().multiplyScalar(0.72), midCrownColor, 0.96, q2, 0.9, CARD_KIND_SHRUB);
        }
      } else if (lod === 1) {
        card(at, size.clone().multiplyScalar(1.18), midCrownColor, gain, q, 0.8, CARD_KIND_SHRUB);
      } else {
        card(at, size.clone().multiplyScalar(1.12), farCrownColor, 0.92, q, 0.65, CARD_KIND_SHRUB);
      }
    }
  }

  return { solid, foliage, blade };
}

function legacyMaterialFor(shader, uniforms) {
  const material = new MeshLambertMaterial();
  material.customProgramCacheKey = () => shader;
  material.onBeforeCompile = program => {
    Object.assign(program.uniforms, uniforms);
    program.vertexShader = shader + `
      attribute vec3 aPlantBase;
      uniform float uPlantSeconds;
      uniform vec3 uPlantWind;
    ` + program.vertexShader.replace('#include <project_vertex>', `
      vec4 planted = instanceMatrix * vec4(transformed, 1.);
      vec3 local = planted.xyz - vec3(aPlantSite.x, aPlantBase.x, aPlantSite.y);
      local.xz = mat2(aPlantBase.y, aPlantBase.z, -aPlantBase.z, aPlantBase.y) * local.xz;
      vec4 plantWorld = modelMatrix * planted;
      plantWorld.xyz += plantWindOffset(local, uPlantSeconds, uPlantWind);
      vec4 mvPosition = viewMatrix * plantWorld;
      gl_Position = projectionMatrix * mvPosition;
    `).replace('#include <worldpos_vertex>', 'vec4 worldPosition = plantWorld;');
  };
  return material;
}

function insertAfterCommon(source, chunk) {
  if (source.includes('#include <common>')) {
    return source.replace('#include <common>', '#include <common>\n' + chunk);
  }
  return chunk + '\n' + source;
}

function patchHybridProgram(program, windShader, uniforms, { cutout, hasPlaneCollapse, isColor }) {
  Object.assign(program.uniforms, uniforms);
  const vertHeader = windShader + '\n' + PLANT_BRUSH_SHADER + `
    attribute vec4 aPlantBase;
    uniform float uPlantSeconds;
    uniform vec3 uPlantWind;
  ` + (cutout ? `
    attribute vec2 aPlantUv;
    attribute vec2 aPlantCard;
    varying vec2 vPlantUv;
    varying vec2 vPlantCard;
  ` : '') + (hasPlaneCollapse ? `
    attribute float aPlantPlane;
  ` : '');

  const projectSnippet = (cutout ? `
    vPlantUv = aPlantUv;
    vPlantCard = aPlantCard;
  ` : '') + (hasPlaneCollapse ? `
    vec3 plantPos = (aPlantCard.x > 2.5 && aPlantCard.x < 3.5 && aPlantPlane > 0.5) ? vec3(0.0) : transformed;
  ` : `
    vec3 plantPos = transformed;
  `) + `
    vec4 planted = instanceMatrix * vec4(plantPos, 1.0);
    vec3 local = planted.xyz - vec3(aPlantSite.x, aPlantBase.x, aPlantSite.y);
    local.xz = mat2(aPlantBase.y, aPlantBase.z, -aPlantBase.z, aPlantBase.y) * local.xz;
    vec4 plantWorld = modelMatrix * planted;
    vec3 plantBaseWorld = plantWorld.xyz;
    plantWorld.xyz += plantWindOffset(local, uPlantSeconds, uPlantWind)
      + plantBrushOffset(local, plantBaseWorld, aPlantBase.w);
    vec4 mvPosition = viewMatrix * plantWorld;
    gl_Position = projectionMatrix * mvPosition;
  `;

  if (typeof program.vertexShader === 'string') {
    program.vertexShader = insertAfterCommon(program.vertexShader, vertHeader)
      .replace('#include <project_vertex>', projectSnippet)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = plantWorld;');
  }

  if (typeof program.fragmentShader === 'string') {
    if (cutout) {
      const fragHeader = `
        uniform float uPlantAlphaCutoff;
        varying vec2 vPlantUv;
        varying vec2 vPlantCard;
      ` + (isColor ? 'uniform float uPlantWetness;\n' : '') + PLANT_CUTOUT_GLSL;
      const alphaSnippet = `
        float plantAlpha = plantFoliageMask(vPlantUv, vPlantCard.x);
        if (plantAlpha < uPlantAlphaCutoff) discard;
        #include <alphatest_fragment>
      `;
      program.fragmentShader = insertAfterCommon(program.fragmentShader, fragHeader)
        .replace('#include <alphatest_fragment>', alphaSnippet);
      if (isColor) {
        program.fragmentShader = program.fragmentShader.replace('#include <color_fragment>', `
          #include <color_fragment>
          diffuseColor.rgb *= mix(1.0, 0.72, clamp(uPlantWetness, 0.0, 1.0));
        `);
      }
    } else if (isColor) {
      program.fragmentShader = insertAfterCommon(program.fragmentShader, 'uniform float uPlantWetness;\n')
        .replace('#include <color_fragment>', `
          #include <color_fragment>
          diffuseColor.rgb *= mix(1.0, 0.78, clamp(uPlantWetness, 0.0, 1.0));
        `);
    }
  }
}

function createHybridMaterialSet(windShader, uniforms, { bank, cutout, hasPlaneCollapse, alphaTest }) {
  const cutoutMeta = cutout ? Object.freeze({ shaderId: PLANT_CUTOUT_SHADER_ID, alphaTest }) : null;
  const color = new MeshLambertMaterial(cutout
    ? { side: DoubleSide, alphaTest, transparent: false, depthWrite: true }
    : { transparent: false, depthWrite: true });
  color.forceSinglePass = true;
  color.customProgramCacheKey = () => 'plant_hybrid_' + bank + '_color_v1';
  color.onBeforeCompile = program => patchHybridProgram(program, windShader, uniforms, {
    cutout, hasPlaneCollapse, isColor: true,
  });

  const depth = new MeshDepthMaterial(cutout
    ? { depthPacking: RGBADepthPacking, side: DoubleSide, alphaTest }
    : { depthPacking: RGBADepthPacking });
  depth.customProgramCacheKey = () => 'plant_hybrid_' + bank + '_depth_v1';
  depth.onBeforeCompile = program => patchHybridProgram(program, windShader, uniforms, {
    cutout, hasPlaneCollapse, isColor: false,
  });

  const distance = new MeshDistanceMaterial(cutout
    ? { side: DoubleSide, alphaTest }
    : {});
  distance.customProgramCacheKey = () => 'plant_hybrid_' + bank + '_distance_v1';
  distance.onBeforeCompile = program => patchHybridProgram(program, windShader, uniforms, {
    cutout, hasPlaneCollapse, isColor: false,
  });

  if (cutoutMeta) {
    color.userData.plantCutout = cutoutMeta;
    depth.userData.plantCutout = cutoutMeta;
    distance.userData.plantCutout = cutoutMeta;
  }
  return { color, depth, distance };
}

function makeBank(name, meshName, trisPerInstance, vertsPerInstance) {
  return {
    name,
    meshName,
    trisPerInstance,
    vertsPerInstance,
    mesh: null,
    materials: null,
    geoHandle: null,
    capacity: 0,
    count: 0,
    bytes: 0,
  };
}

function emptyLodBucket() {
  return {
    rows: 0,
    instances: 0,
    triangles: 0,
    solidInstances: 0,
    foliageInstances: 0,
    bladeInstances: 0,
    drawCalls: 0,
  };
}

function makeLodMap() {
  return {
    near: emptyLodBucket(),
    mid: emptyLodBucket(),
    far: emptyLodBucket(),
    culled: emptyLodBucket(),
  };
}

const LOD_KEYS = ['near', 'mid', 'far', 'culled'];

function rowCacheKey(plant, lod, stage, configTag) {
  const colors = plant.colors;
  const dev = plant.development;
  return [
    configTag,
    plant.id,
    lod,
    stage,
    plant.habit.leafDensity,
    colors[0], colors[1], colors[2],
    dev ? dev.stageIndex : -1,
    dev ? dev.shapeSeed : '',
  ].join('|');
}

function sameBrushList(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    const x = a[i], y = b[i];
    if (x.key !== y.key || x.x !== y.x || x.y !== y.y || x.z !== y.z ||
        x.radiusM !== y.radiusM || x.strength01 !== y.strength01) {
      return false;
    }
  }
  return true;
}

function codePointCompare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Bind an instanced plant batch to `root`. Preserves the legacy solid-box path
 * by default (`options.hybrid` omitted or false) and enables solid skeleton +
 * branch-oriented crossed foliage cards + narrow tapered blades + fixed-capacity
 * GPU brush interaction when `options.hybrid` is enabled.
 */
export function bindPlantBatch(root, options) {
  if (!root?.isObject3D || typeof root.add !== 'function') {
    throw new TypeError('Invalid plant batch root');
  }
  const config = parseBatchOptions(options);
  const configTag = config.hybrid
    ? ['h', config.cullTinyRadiusM, config.densityScale].join(':')
    : 'l';

  const ownScope = config.scope === null ? new ResourceScope('plant_batch') : null;
  const scope = ownScope ?? config.scope;
  const bufferOwner = new BufferOwnership({ scope, createGeometry: createBankGeometry });

  const brushPosRadius = Array.from({ length: PLANT_BRUSH_CAPACITY }, () => new Vector4(0, 0, 0, 0));
  const brushState = Array.from({ length: PLANT_BRUSH_CAPACITY }, () => new Vector4(0, 0, 0, 0));
  const uniforms = {
    uPlantSeconds: { value: 0 },
    uPlantWind: { value: new Vector3() },
    uPlantAlphaCutoff: { value: config.alphaTest },
    uPlantWetness: { value: 0 },
    uPlantSunDir: { value: new Vector3(0, 1, 0) },
    uPlantBrushPosRadius: { value: brushPosRadius },
    uPlantBrushState: { value: brushState },
    uPlantBrushCount: { value: 0 },
  };

  const solidBank = makeBank('solid', 'Harvestable plants', 12, 24);
  const foliageBank = makeBank('foliage', 'Harvestable plant foliage', 6, 12);
  const bladeBank = makeBank('blade', 'Harvestable plant blades', 5, 7);
  const allBanks = config.hybrid ? [solidBank, foliageBank, bladeBank] : [solidBank];

  const rowCache = new WeakMap();
  const ownedMaterials = [];
  const floating = [];
  const batchCenter = { x: 0, y: 0, z: 0 };

  let disposed = false;
  let detachScope = null;
  let lastSyncEntries = [];
  let activeTier = config.tier;
  let lastSurfaceFrame = null;
  let hasUpdated = false;
  let lastSeconds = 0;
  let lastWindX = 0;
  let lastWindY = 0;
  let lastWindZ = 0;
  let lastWaterSeconds = 0;
  let lastWaterOptions = undefined;
  let lastRain01 = 0;
  let lastSelected = [];
  let releasingSlots = [];
  let lastFilteredDomain = 0;
  let lastTruncated = 0;
  let lastBrushCapacity = plantBrushCapacityForTier(activeTier, config.maxBrushes);
  let lastBrushSlotsUsed = 0;
  let cachedStats = null;

  let totalRows = 0;
  let visibleRows = 0;
  let culledRows = 0;
  let byLod = makeLodMap();
  let syncs = 0;
  let syncsSkipped = 0;
  let repackedRows = 0;
  let cachedRows = 0;
  let updates = 0;
  let updatesSkipped = 0;
  let uploads = 0;
  let uniformUploads = 0;
  let uploadedBytes = 0;
  let allocations = 0;
  let releases = 0;
  let materialsCreated = 0;
  let materialsDisposed = 0;

  function ensureMaterials(bank, windShader) {
    if (bank.materials) return bank.materials;
    if (!config.hybrid) {
      const color = legacyMaterialFor(windShader, uniforms);
      bank.materials = { color, depth: null, distance: null };
      ownedMaterials.push(color);
      materialsCreated += 1;
      return bank.materials;
    }
    const cutout = bank.name !== 'solid';
    const set = createHybridMaterialSet(windShader, uniforms, {
      bank: bank.name,
      cutout,
      hasPlaneCollapse: bank.name === 'foliage',
      alphaTest: config.alphaTest,
    });
    bank.materials = set;
    ownedMaterials.push(set.color, set.depth, set.distance);
    materialsCreated += 3;
    return set;
  }

  function releaseBankMesh(bank) {
    if (bank.mesh) {
      bank.mesh.removeFromParent();
      bank.mesh.dispose();
      bank.mesh = null;
    }
    if (bank.geoHandle) {
      const handle = bank.geoHandle;
      bank.geoHandle = null;
      handle.release();
      releases += 1;
    }
    bank.capacity = 0;
    bank.count = 0;
    bank.bytes = 0;
  }

  function ensureBankCapacity(bank, count, windShader) {
    if (count <= bank.capacity) return 0;
    const nextCapacity = 2 ** Math.ceil(Math.log2(Math.max(128, count)));
    const key = bank.name + '/' + nextCapacity;
    const nextHandle = bufferOwner.acquire(key, {
      bank: bank.name,
      capacity: nextCapacity,
      hybrid: config.hybrid,
    });
    let nextMesh;
    let mats;
    try {
      mats = ensureMaterials(bank, windShader);
      nextMesh = new InstancedMesh(nextHandle.geometry, mats.color, nextCapacity);
    } catch (error) {
      nextHandle.release();
      throw error;
    }
    allocations += 1;
    const prevMesh = bank.mesh;
    const prevHandle = bank.geoHandle;
    nextMesh.name = bank.meshName;
    nextMesh.receiveShadow = true;
    if (config.hybrid) {
      nextMesh.castShadow = config.castShadow;
      nextMesh.customDepthMaterial = mats.depth;
      nextMesh.customDistanceMaterial = mats.distance;
    }
    nextMesh.count = 0;
    nextMesh.visible = false;
    root.add(nextMesh);
    if (prevMesh) {
      prevMesh.removeFromParent();
      prevMesh.dispose();
    }
    if (prevHandle) {
      prevHandle.release();
      releases += 1;
    }
    bank.mesh = nextMesh;
    bank.geoHandle = nextHandle;
    bank.capacity = nextCapacity;
    bank.bytes = measureBankBytes(nextMesh);
    return bank.bytes;
  }

  function writeBank(bank, count, packedRows, field) {
    const mesh = bank.mesh;
    if (!mesh) return;
    mesh.count = count;
    mesh.visible = count > 0;
    bank.count = count;
    if (!count) {
      bank.bytes = measureBankBytes(mesh);
      return;
    }
    const { aPlantWind, aPlantSite, aPlantBase, aPlantCard } = mesh.geometry.attributes;
    let index = 0;
    for (let r = 0; r < packedRows.length; r += 1) {
      const { plant, packed, floatingEntry } = packedRows[r];
      const list = packed[field];
      if (!list.length) continue;
      const { wind, fit, yaw } = plant;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const baseY = fit.at[1];
      const first = index;
      for (let i = 0; i < list.length; i += 1) {
        const part = list[i];
        mesh.setMatrixAt(index, part.matrix);
        mesh.setColorAt(index, part.color);
        aPlantWind.array.set(wind.attributes.aPlantWind, 4 * index);
        aPlantSite.array.set(wind.attributes.aPlantSite, 4 * index);
        if (config.hybrid) {
          aPlantBase.setXYZW(index, baseY, cosY, sinY, part.brush);
        } else {
          aPlantBase.setXYZ(index, baseY, cosY, sinY);
        }
        if (aPlantCard) {
          aPlantCard.setXY(index, part.cardKind, config.alphaTest);
        }
        index += 1;
      }
      if (floatingEntry) floatingEntry.ranges.push({ bank, first, end: index });
    }
    aPlantWind.needsUpdate = true;
    aPlantSite.needsUpdate = true;
    aPlantBase.needsUpdate = true;
    if (aPlantCard) aPlantCard.needsUpdate = true;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    if (mesh.boundingSphere) mesh.boundingSphere.radius += 2;
    bank.bytes = measureBankBytes(mesh);
    const stride = (4 + 4 + (config.hybrid ? 4 : 3) + (aPlantCard ? 2 : 0) + 16 + 3) * 4;
    uploads += 1;
    uploadedBytes += count * stride;
  }

  function sync(rows) {
    if (disposed) return DISPOSED_RESULT;
    if (!Array.isArray(rows)) return INVALID_ROWS_RESULT;

    const active = [];
    const nextEntries = [];
    let unchanged = true;
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      if (!row || !row.visible) continue;
      const plant = row.plant;
      if (!plant || !plant.habit || !plant.fit || !plant.wind || !Array.isArray(plant.colors)) {
        return INVALID_ROWS_RESULT;
      }
      const lod = normalizeLod(row.lod, config.hybrid);
      const cacheKey = rowCacheKey(plant, lod, row.stage, configTag);
      active.push({ row, plant, lod, cacheKey });
      nextEntries.push({ row, plant, cacheKey });
      const prev = lastSyncEntries[active.length - 1];
      if (!prev || prev.row !== row || prev.plant !== plant || prev.cacheKey !== cacheKey) {
        unchanged = false;
      }
    }
    if (unchanged && active.length === lastSyncEntries.length && rows.length === totalRows && syncs > 0) {
      syncsSkipped += 1;
      cachedStats = null;
      return Object.freeze({ ok: true, repacked: 0, uploaded: false });
    }

    totalRows = rows.length;
    visibleRows = active.length;
    culledRows = 0;
    byLod = makeLodMap();
    floating.length = 0;

    let solidCount = 0;
    let foliageCount = 0;
    let bladeCount = 0;
    let repacked = 0;
    let sumX = 0;
    let sumY = 0;
    let sumZ = 0;
    let positioned = 0;
    const packedRows = [];

    for (let i = 0; i < active.length; i += 1) {
      const item = active[i];
      const { row, plant, lod, cacheKey } = item;
      let entry = rowCache.get(row);
      if (!entry || entry.key !== cacheKey) {
        const packed = config.hybrid ? hybridCells(row, lod, config) : cells(row);
        entry = { key: cacheKey, packed };
        rowCache.set(row, entry);
        repacked += 1;
        repackedRows += 1;
      } else {
        cachedRows += 1;
      }
      const { packed } = entry;
      const sN = packed.solid.length;
      const fN = packed.foliage.length;
      const bN = packed.blade.length;
      solidCount += sN;
      foliageCount += fN;
      bladeCount += bN;

      const lodKey = LOD_KEYS[lod];
      const bucket = byLod[lodKey];
      bucket.rows += 1;
      bucket.solidInstances += sN;
      bucket.foliageInstances += fN;
      bucket.bladeInstances += bN;
      bucket.instances += sN + fN + bN;
      bucket.triangles += sN * solidBank.trisPerInstance
        + fN * foliageBank.trisPerInstance
        + bN * bladeBank.trisPerInstance;
      bucket.drawCalls = (bucket.solidInstances > 0 ? 1 : 0)
        + (bucket.foliageInstances > 0 ? 1 : 0)
        + (bucket.bladeInstances > 0 ? 1 : 0);
      if (lod >= 3) {
        culledRows += 1;
      } else {
        sumX += plant.fit.at[0];
        sumY += plant.fit.at[1];
        sumZ += plant.fit.at[2];
        positioned += 1;
      }

      let floatingEntry = null;
      if (plant.habit.form === 'floating' && (sN + fN + bN) > 0) {
        floatingEntry = { plant, ranges: [] };
        floating.push(floatingEntry);
      }
      packedRows.push({ plant, packed, floatingEntry });
    }

    if (positioned > 0) {
      batchCenter.x = sumX / positioned;
      batchCenter.y = sumY / positioned;
      batchCenter.z = sumZ / positioned;
    } else {
      batchCenter.x = 0;
      batchCenter.y = 0;
      batchCenter.z = 0;
    }

    const firstShader = active[0]?.plant.wind.shader ?? '';
    if (solidCount > 0) ensureBankCapacity(solidBank, solidCount, firstShader);
    if (config.hybrid && foliageCount > 0) ensureBankCapacity(foliageBank, foliageCount, firstShader);
    if (config.hybrid && bladeCount > 0) ensureBankCapacity(bladeBank, bladeCount, firstShader);

    writeBank(solidBank, solidCount, packedRows, 'solid');
    if (config.hybrid) {
      writeBank(foliageBank, foliageCount, packedRows, 'foliage');
      writeBank(bladeBank, bladeCount, packedRows, 'blade');
    }

    lastSyncEntries = nextEntries;
    syncs += 1;
    cachedStats = null;
    return Object.freeze({ ok: true, repacked, uploaded: true });
  }

  function advanceBrushes(selected, dt, capacity) {
    const activeKeys = new Set();
    for (let i = 0; i < selected.length; i += 1) activeKeys.add(selected[i].key);

    if (dt < 0) {
      releasingSlots = [];
    } else if (dt > 0) {
      const decay = Math.exp(-dt * config.reboundRate);
      const nextReleasing = [];
      const seenReleasing = new Set();
      for (let i = 0; i < releasingSlots.length; i += 1) {
        const slot = releasingSlots[i];
        if (activeKeys.has(slot.key)) continue;
        const strength = slot.strength * decay;
        if (strength >= REBOUND_EPSILON) {
          seenReleasing.add(slot.key);
          nextReleasing.push({ key: slot.key, x: slot.x, y: slot.y, z: slot.z, radiusM: slot.radiusM, strength });
        }
      }
      for (let i = 0; i < lastSelected.length; i += 1) {
        const prev = lastSelected[i];
        if (activeKeys.has(prev.key) || seenReleasing.has(prev.key)) continue;
        const strength = prev.strength01 * decay;
        if (strength >= REBOUND_EPSILON) {
          seenReleasing.add(prev.key);
          nextReleasing.push({ key: prev.key, x: prev.x, y: prev.y, z: prev.z, radiusM: prev.radiusM, strength });
        }
      }
      nextReleasing.sort((a, b) => {
        if (b.strength !== a.strength) return b.strength - a.strength;
        return codePointCompare(a.key, b.key);
      });
      releasingSlots = nextReleasing;
    } else if (releasingSlots.length > 0) {
      releasingSlots = releasingSlots.filter(slot => !activeKeys.has(slot.key));
    }

    let used = 0;
    for (let i = 0; i < selected.length && used < capacity; i += 1) {
      const b = selected[i];
      brushPosRadius[used].set(clampF32(b.x), clampF32(b.y), clampF32(b.z), clampF32(b.radiusM));
      brushState[used].set(b.strength01, 0, 0, 0);
      used += 1;
    }
    const spareStart = used;
    const keptReleasing = [];
    for (let i = 0; i < releasingSlots.length && used < capacity; i += 1) {
      const r = releasingSlots[i];
      brushPosRadius[used].set(clampF32(r.x), clampF32(r.y), clampF32(r.z), clampF32(r.radiusM));
      brushState[used].set(r.strength, 0, 0, 0);
      keptReleasing.push(r);
      used += 1;
    }
    releasingSlots = keptReleasing;
    for (let i = used; i < PLANT_BRUSH_CAPACITY; i += 1) {
      brushPosRadius[i].set(0, 0, 0, 0);
      brushState[i].set(0, 0, 0, 0);
    }
    uniforms.uPlantBrushCount.value = used;
    lastBrushSlotsUsed = used;
    return used - spareStart;
  }

  function update(rawFrame) {
    if (disposed) return DISPOSED_RESULT;
    const frame = readUpdateFrame(rawFrame);
    if (frame.ok === false) return frame;

    let parsedSf = null;
    let effSeconds;
    let effWindX;
    let effWindY;
    let effWindZ;
    let effTier = activeTier;
    let effRain01 = lastRain01;
    let effSun = null;

    if (Object.hasOwn(frame, 'surfaceFrame')) {
      if (frame.surfaceFrame === undefined) {
        parsedSf = null;
      } else {
        const checked = readSurfaceFrame(frame.surfaceFrame);
        if (checked.ok === false) return checked;
        parsedSf = checked;
      }
    }

    if (parsedSf !== null) {
      effSeconds = parsedSf.seconds;
      // sampleEnvironment already damps wind and rain01 by (1 - shelter01); avoid double-damping.
      effWindX = clampWind(parsedSf.wind.x);
      effWindY = 0;
      effWindZ = clampWind(parsedSf.wind.z);
      effTier = parsedSf.tier;
      effRain01 = parsedSf.rain01;
      effSun = parsedSf.sunDirection;
    } else {
      if (!isScalar(frame.seconds) || frame.seconds < 0 || !isVec3Array(frame.wind)) {
        return INVALID_FRAME_RESULT;
      }
      effSeconds = frame.seconds === 0 ? 0 : frame.seconds;
      effWindX = frame.wind[0];
      effWindY = frame.wind[1];
      effWindZ = frame.wind[2];
    }

    let effWaterSeconds = effSeconds;
    if (frame.waterSeconds !== undefined) {
      if (!isScalar(frame.waterSeconds)) return INVALID_FRAME_RESULT;
      effWaterSeconds = frame.waterSeconds;
    }
    const waterOptions = frame.waterOptions ?? {};

    let effFocus = batchCenter;
    if (frame.focus !== undefined) {
      const parsedFocus = readPlainVec3(frame.focus);
      if (parsedFocus === null) return INVALID_FOCUS_RESULT;
      effFocus = parsedFocus;
    }

    const capacity = plantBrushCapacityForTier(effTier, config.maxBrushes);
    let nextSelected = EMPTY_ARRAY;
    let filteredDomain = 0;
    let truncated = 0;
    if (frame.brushes !== undefined) {
      const sel = selectPlantBrushes(frame.brushes, {
        reference: effFocus,
        capacity,
        domainId: config.domainId,
      });
      if (!sel.ok) return sel;
      nextSelected = sel.selected;
      filteredDomain = sel.filteredDomain;
      truncated = sel.truncated;
    }

    const dt = hasUpdated ? effSeconds - lastSeconds : 0;
    const sfSame = parsedSf !== null
      ? (lastSurfaceFrame !== null && sameSurfaceFrame(lastSurfaceFrame, parsedSf))
      : lastSurfaceFrame === null;
    const waterOptsSame = floating.length === 0 || frame.waterOptions === lastWaterOptions;
    if (hasUpdated && sfSame && effSeconds === lastSeconds &&
        effWindX === lastWindX && effWindY === lastWindY && effWindZ === lastWindZ &&
        effWaterSeconds === lastWaterSeconds && waterOptsSame && effTier === activeTier &&
        effRain01 === lastRain01 && sameBrushList(lastSelected, nextSelected) &&
        (releasingSlots.length === 0 || dt === 0)) {
      updatesSkipped += 1;
      cachedStats = null;
      return UNCHANGED_UPDATE_RESULT;
    }

    uniforms.uPlantSeconds.value = effSeconds;
    uniforms.uPlantWind.value.set(effWindX, effWindY, effWindZ);
    uniforms.uPlantWetness.value = effRain01;
    if (effSun !== null) {
      uniforms.uPlantSunDir.value.set(effSun.x, effSun.y, effSun.z);
    }

    advanceBrushes(nextSelected, dt, capacity);
    lastSelected = nextSelected;
    lastFilteredDomain = filteredDomain;
    lastTruncated = truncated;
    lastBrushCapacity = capacity;
    activeTier = effTier;
    lastSurfaceFrame = parsedSf;
    lastSeconds = effSeconds;
    lastWindX = effWindX;
    lastWindY = effWindY;
    lastWindZ = effWindZ;
    lastWaterSeconds = effWaterSeconds;
    lastWaterOptions = frame.waterOptions;
    lastRain01 = effRain01;
    hasUpdated = true;
    uniformUploads += 1;
    updates += 1;

    const windTuple = [effWindX, effWindY, effWindZ];
    const touchedBanks = new Set();
    let waveFloatsWritten = 0;
    for (let i = 0; i < floating.length; i += 1) {
      const { plant, ranges } = floating[i];
      const { at: [x, y, z], center } = plant.fit;
      const wave = evaluateLayer3WaterSurfaceWaveAt(x, z, y, effWaterSeconds,
        { ...waterOptions, depthM: y - center.groundY });
      const waveY = wave.lilyAnchorY - y;
      plant.wind.update({ seconds: effSeconds, wind: windTuple, waveY });
      for (let r = 0; r < ranges.length; r += 1) {
        const { bank, first, end } = ranges[r];
        const site = bank.mesh?.geometry?.attributes?.aPlantSite;
        if (!site) continue;
        for (let k = first; k < end; k += 1) site.setW(k, waveY);
        touchedBanks.add(bank);
        waveFloatsWritten += (end - first) * 4;
      }
    }
    for (const bank of touchedBanks) {
      bank.mesh.geometry.attributes.aPlantSite.needsUpdate = true;
      uploads += 1;
    }
    if (waveFloatsWritten > 0) uploadedBytes += waveFloatsWritten * 4;

    cachedStats = null;
    return APPLIED_UPDATE_RESULT;
  }

  function snapshotBank(bank) {
    const drawCalls = bank.count > 0 && bank.mesh?.visible ? 1 : 0;
    const shadowDrawCalls = drawCalls && bank.mesh?.castShadow ? 1 : 0;
    return Object.freeze({
      instances: bank.count,
      capacity: bank.capacity,
      triangles: bank.count * bank.trisPerInstance,
      vertices: bank.count * bank.vertsPerInstance,
      drawCalls,
      shadowDrawCalls,
      bytes: bank.bytes,
    });
  }

  function buildStats() {
    if (cachedStats !== null) return cachedStats;
    const solid = snapshotBank(solidBank);
    const foliage = snapshotBank(foliageBank);
    const blade = snapshotBank(bladeBank);
    const frozenLod = Object.freeze({
      near: Object.freeze({ ...byLod.near }),
      mid: Object.freeze({ ...byLod.mid }),
      far: Object.freeze({ ...byLod.far }),
      culled: Object.freeze({ ...byLod.culled }),
    });
    const activeInstances = solid.instances + foliage.instances + blade.instances;
    const hasHybridFoliage = config.hybrid && (foliage.instances > 0 || blade.instances > 0);
    cachedStats = Object.freeze({
      mode: config.hybrid ? 'hybrid' : 'legacy',
      disposed,
      domainId: config.domainId,
      tier: activeTier,
      rows: Object.freeze({
        total: totalRows,
        visible: visibleRows,
        culled: culledRows,
      }),
      instances: activeInstances,
      triangles: solid.triangles + foliage.triangles + blade.triangles,
      vertices: solid.vertices + foliage.vertices + blade.vertices,
      // Merged GPU draw-call submission count across all active LODs and banks.
      drawCalls: solid.drawCalls + foliage.drawCalls + blade.drawCalls,
      shadowDrawCalls: solid.shadowDrawCalls + foliage.shadowDrawCalls + blade.shadowDrawCalls,
      banks: Object.freeze({ solid, foliage, blade }),
      byLod: frozenLod,
      syncs,
      syncsSkipped,
      repackedRows,
      cachedRows,
      updates,
      updatesSkipped,
      uploads,
      uniformUploads,
      uploadedBytes,
      allocations,
      releases,
      materialsCreated,
      materialsDisposed,
      liveGeometries: allocations - releases,
      liveMaterials: materialsCreated - materialsDisposed,
      liveBytes: solid.bytes + foliage.bytes + blade.bytes,
      brushCapacity: lastBrushCapacity,
      brushMaxCapacity: PLANT_BRUSH_CAPACITY,
      activeBrushes: lastSelected.length,
      releasingBrushes: releasingSlots.length,
      brushSlotsUsed: lastBrushSlotsUsed,
      brushesFilteredDomain: lastFilteredDomain,
      brushesTruncated: lastTruncated,
      brushKeys: Object.freeze(lastSelected.map(b => b.key)),
      alphaTest: config.hybrid ? config.alphaTest : null,
      overdraw: 'unknown',
      gpuTimeMs: 'unknown',
      overdrawRequiresHardwareCheck: hasHybridFoliage,
    });
    return cachedStats;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    const detach = detachScope;
    detachScope = null;
    if (detach) detach();
    floating.length = 0;
    lastSyncEntries = [];
    lastSelected = [];
    releasingSlots = [];
    lastSurfaceFrame = null;
    lastBrushSlotsUsed = 0;
    uniforms.uPlantBrushCount.value = 0;
    for (let i = 0; i < PLANT_BRUSH_CAPACITY; i += 1) {
      brushPosRadius[i].set(0, 0, 0, 0);
      brushState[i].set(0, 0, 0, 0);
    }
    for (const bank of allBanks) releaseBankMesh(bank);
    bufferOwner.dispose();
    for (let i = 0; i < ownedMaterials.length; i += 1) {
      ownedMaterials[i].dispose();
      materialsDisposed += 1;
    }
    ownedMaterials.length = 0;
    for (const bank of allBanks) bank.materials = null;
    if (ownScope && !ownScope.disposed) ownScope.dispose();
    totalRows = 0;
    visibleRows = 0;
    culledRows = 0;
    byLod = makeLodMap();
    cachedStats = null;
  }

  if (!ownScope) {
    detachScope = scope.onDispose(() => dispose());
  }

  return {
    sync,
    update,
    dispose,
    get mesh() { return solidBank.mesh ?? undefined; },
    get foliageMesh() { return foliageBank.mesh; },
    get bladeMesh() { return bladeBank.mesh; },
    get meshes() {
      const list = [];
      for (const bank of allBanks) if (bank.mesh) list.push(bank.mesh);
      return Object.freeze(list);
    },
    get stats() { return buildStats(); },
  };
}
