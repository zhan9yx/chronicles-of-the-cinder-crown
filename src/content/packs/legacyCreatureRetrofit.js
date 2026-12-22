/**
 * @file src/content/packs/legacyCreatureRetrofit.js
 * Non-destructive Legacy Creature Dual-Variant Retrofit Engine.
 *
 * Guarantees:
 *   - ZERO `three` imports (100% pure JS typed-array math & engine-neutral scene nodes).
 *   - ZERO rewriting of legacy voxel silhouettes, vertex colors, normals, UVs, or materials.
 *   - Lossless spatial triangle partitioning (`lostTriangles === 0`) for flat legacy meshes
 *     (ambientFauna, mhVoxelMesher, voxelRanchMesher, voxelSlowLifeMesher, culture meshes),
 *     exact joint-preserving triangle binding for named-group articulated monsters
 *     (articulatedMonsterMesher), and non-destructive bone aliasing for full-skeleton
 *     legacy creatures (`fam_*` / `c4_wildlife_*`).
 *   - Unified `animate(t, clip, opts)` compatible with both `(t, clip, opts)` and `(clip, t)`,
 *     72-template `motion_library`, `ExtendedCreatureCueDriver`, and `ShowcaseSoftIkRig`.
 *   - Option 2 / Option 1 `eyeSockets` (respecting `eyeless: true` and preserving any
 *     explicit sockets emitted directly by legacy meshers) + `FacialExpressionContract` v1
 *     `expressionSpec` inheritance.
 */

import {
  ATTACK_STYLES,
  inferAttackStyle,
  inferClade,
  locomotors,
  motionDNA,
  phaseFor,
} from '../../core/creature_motion/CreatureMotionDNA.js';
import { createDefaultHumanoidExpressionSpec } from './shared/FacialExpressionContract.js';

const DEFAULT_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'attack', 'special']);
const PUPIL_SHAPE_SET = new Set(['Round', 'VerticalSlit', 'HorizontalRect', 'GlowingCore', 'Compound']);
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function round6(v) {
  if (!Number.isFinite(v)) return 0;
  const r = Math.round(v * 1e6) / 1e6;
  return Object.is(r, -0) ? 0 : r;
}

function normalizeHex(val, fallback) {
  if (typeof val === 'number' && Number.isInteger(val) && val >= 0 && val <= 0xffffff) {
    return `#${val.toString(16).padStart(6, '0')}`;
  }
  if (typeof val === 'string' && HEX_COLOR_RE.test(val)) {
    return val.toLowerCase();
  }
  return fallback;
}

function validBounds(b) {
  return Boolean(
    b &&
      b.min &&
      b.max &&
      Number.isFinite(b.min.x) &&
      Number.isFinite(b.min.y) &&
      Number.isFinite(b.min.z) &&
      Number.isFinite(b.max.x) &&
      Number.isFinite(b.max.y) &&
      Number.isFinite(b.max.z)
  );
}

function isBiologicallyEyeless(baseEntry, activeEntry, rawHandle = null) {
  if (rawHandle?.eyeless === true || rawHandle?.eyeProfile?.eyeless === true) return true;
  if (baseEntry?.eyeless === true || baseEntry?.eyeProfile?.eyeless === true) return true;
  if (activeEntry?.eyeless === true || activeEntry?.eyeProfile?.eyeless === true) return true;
  return false;
}

function inferPupilShapeForClade(id, clade) {
  const s = String(id || '').toLowerCase();
  if (/(?:spider|crab|scorpion|beetle|mantis|ant|bee|wasp|moth|dragonfly|crustacean|insect)/.test(s) || clade === 'arachnid') {
    return 'Compound';
  }
  if (/(?:golem|automaton|construct|skeleton|wisp|ghost|elemental|slime|ooze|jelly|gel|armor|statue|mimic)/.test(s) || clade === 'slime_ethereal') {
    return 'GlowingCore';
  }
  if (/(?:cat|fox|wolf|snake|serpent|viper|lizard|dragon|drake|wyvern|croc|alligator|owl|frog|toad|bat)/.test(s)) {
    return 'VerticalSlit';
  }
  if (/(?:deer|stag|elk|goat|sheep|ram|cow|ox|bull|cattle|horse|pony|donkey|camel|yak|bison|buffalo)/.test(s) || clade === 'cervid' || clade === 'bovid_caprine' || clade === 'equine') {
    return 'HorizontalRect';
  }
  return 'Round';
}

function inferNocturnalForClade(id) {
  const s = String(id || '').toLowerCase();
  return /(?:wolf|fox|cat|owl|bat|spider|serpent|viper|drake|dragon|wyvern|drow|vampire|werewolf|nocturnal|night|shadow|abyss|cave|cavern|deepwell|gloom|moth)/.test(s);
}

function resolveArchetype(activeEntry, baseEntry, rawHandle = null) {
  const cand =
    activeEntry?.motionProfile?.archetype ||
    rawHandle?.motionProfile?.archetype ||
    rawHandle?.archetype ||
    rawHandle?.object3D?.rigCategory ||
    baseEntry?.motionProfile?.archetype ||
    'quadruped';
  const s = String(cand || 'quadruped').toLowerCase();
  if (s === 'avian' || s === 'winged_drake' || s === 'avian_winged') return 'avian_winged';
  if (s === 'arachnid' || s === 'crustacean_arachnid') return 'crustacean_arachnid';
  if (s === 'slime_elemental' || s === 'floating' || s === 'floating_ethereal' || s === 'slime_amorphous') {
    return 'floating_ethereal';
  }
  if (s === 'serpentine_aquatic' || s === 'aquatic') return 'aquatic';
  if (s === 'serpentine') return 'serpentine';
  if (s === 'colossus' || s === 'colossal_boss') return 'colossal_boss';
  if (s === 'biped') return 'biped';
  return Object.hasOwn(locomotors, s) ? s : 'quadruped';
}

/**
 * Derive Option 2 / Option 1 pure-data `eyeSockets[]` aligned to a creature's
 * head bone local bounds (respecting `eyeless: true` and preserving any explicit
 * legacy sockets emitted directly by a legacy mesher).
 */
export function deriveLegacyEyeSockets(
  activeEntry,
  baseEntry,
  headBoundsLocal = null,
  rawHandle = null,
  boneName = 'head'
) {
  if (isBiologicallyEyeless(baseEntry, activeEntry, rawHandle)) {
    return Object.freeze([]);
  }
  if (Array.isArray(rawHandle?.eyeSockets) && rawHandle.eyeSockets.length > 0) {
    return rawHandle.eyeSockets;
  }
  if (Array.isArray(baseEntry?.eyeSockets) && baseEntry.eyeSockets.length > 0) {
    return baseEntry.eyeSockets;
  }

  const resolvedBone = typeof boneName === 'string' && boneName.length > 0 ? boneName : 'head';

  const activeSockets = Array.isArray(activeEntry?.eyeSockets) ? activeEntry.eyeSockets : [];
  const refSocket = activeSockets[0] || null;
  const id = activeEntry?.id || baseEntry?.id || rawHandle?.assetId || '';
  const arch = resolveArchetype(activeEntry, baseEntry, rawHandle);
  const clade = inferClade(id, arch, arch);

  const pupilShape =
    refSocket && PUPIL_SHAPE_SET.has(refSocket.pupilShape)
      ? refSocket.pupilShape
      : inferPupilShapeForClade(id, clade);
  const irisHex = normalizeHex(refSocket?.irisHex, '#d49a34');
  const eyelidHex = normalizeHex(refSocket?.eyelidHex, '#5c4a3c');
  const nocturnal =
    typeof refSocket?.nocturnal === 'boolean' ? refSocket.nocturnal : inferNocturnalForClade(id);

  // Determine head-local bounding span
  let minX = -0.1;
  let maxX = 0.1;
  let minY = -0.05;
  let maxY = 0.15;
  let minZ = -0.1;
  let maxZ = 0.1;
  if (validBounds(headBoundsLocal)) {
    minX = headBoundsLocal.min.x;
    maxX = headBoundsLocal.max.x;
    minY = headBoundsLocal.min.y;
    maxY = headBoundsLocal.max.y;
    minZ = headBoundsLocal.min.z;
    maxZ = headBoundsLocal.max.z;
  } else if (validBounds(baseEntry?.bounds)) {
    const b = baseEntry.bounds;
    const w = Math.max(0.08, b.max.x - b.min.x);
    const h = Math.max(0.08, b.max.y - b.min.y);
    const d = Math.max(0.08, b.max.z - b.min.z);
    const headSpan = clamp(Math.min(w, h) * 0.42, 0.06, 0.48);
    minX = -headSpan * 0.5;
    maxX = headSpan * 0.5;
    minY = 0;
    maxY = headSpan;
    minZ = -headSpan * 0.4;
    maxZ = Math.min(d * 0.35, headSpan * 0.6);
  }

  const spanX = Math.max(0.04, maxX - minX);
  const spanY = Math.max(0.04, maxY - minY);
  const spanZ = Math.max(0.04, maxZ - minZ);
  const cx = (minX + maxX) * 0.5;
  const eyeY = minY + spanY * 0.58;
  const eyeZ = maxZ - Math.min(0.012, spanZ * 0.08);
  const vs = clamp(Math.min(spanX, spanY) * 0.11, 0.008, 0.032);
  const halfW = Math.max(vs, Math.min(spanX * 0.16, vs * 1.5));
  const halfH = Math.max(vs * 0.75, Math.min(spanY * 0.14, vs * 1.2));
  const halfD = Math.max(vs * 0.5, 0.006);
  const sepX = clamp(spanX * 0.24, halfW + vs * 0.5, spanX * 0.42);

  const isCyclops = activeSockets.length === 1 && activeSockets[0]?.side === 'C';
  if (isCyclops) {
    return Object.freeze([
      Object.freeze({
        side: 'C',
        bone: resolvedBone,
        center: Object.freeze([round6(cx), round6(eyeY), round6(eyeZ)]),
        bounds: Object.freeze({
          min: Object.freeze([round6(cx - halfW), round6(eyeY - halfH), round6(eyeZ - halfD)]),
          max: Object.freeze([round6(cx + halfW), round6(eyeY + halfH), round6(eyeZ + halfD)]),
        }),
        facing: Object.freeze([0, 0, 1]),
        voxelSize: round6(vs),
        pupilShape,
        irisHex,
        eyelidHex,
        nocturnal,
      }),
    ]);
  }

  const mkSocket = (side, xPos) =>
    Object.freeze({
      side,
      bone: resolvedBone,
      center: Object.freeze([round6(xPos), round6(eyeY), round6(eyeZ)]),
      bounds: Object.freeze({
        min: Object.freeze([round6(xPos - halfW), round6(eyeY - halfH), round6(eyeZ - halfD)]),
        max: Object.freeze([round6(xPos + halfW), round6(eyeY + halfH), round6(eyeZ + halfD)]),
      }),
      facing: Object.freeze([0, 0, 1]),
      voxelSize: round6(vs),
      pupilShape,
      irisHex,
      eyelidHex,
      nocturnal,
    });

  return Object.freeze([mkSocket('L', cx - sepX), mkSocket('R', cx + sepX)]);
}

/**
 * Inherit or generate a contract-valid `expressionSpec` v1 matching `FacialExpressionContract.js`.
 */
export function deriveLegacyExpressionSpec(activeEntry, baseEntry, eyeSockets = []) {
  if (baseEntry?.expressionSpec && typeof baseEntry.expressionSpec === 'object') {
    return baseEntry.expressionSpec;
  }
  if (activeEntry?.expressionSpec && typeof activeEntry.expressionSpec === 'object') {
    return activeEntry.expressionSpec;
  }
  const id = activeEntry?.id || baseEntry?.id || 'legacy_creature';
  const arch = resolveArchetype(activeEntry, baseEntry);
  const clade = inferClade(id, arch, arch);
  const refSocket = Array.isArray(eyeSockets) && eyeSockets.length > 0 ? eyeSockets[0] : null;
  const eyelidHex = normalizeHex(refSocket?.eyelidHex, '#6a5848');
  const eyeGlowHex = normalizeHex(refSocket?.irisHex, '#e2b24c');
  const rawVs = Number(baseEntry?.budget?.voxelSizeMeters ?? activeEntry?.budget?.voxelSizeMeters ?? 0.012);
  const vs = clamp(Number.isFinite(rawVs) ? rawVs : 0.012, 0.005, 0.020);
  const socketRefs =
    Array.isArray(eyeSockets) && eyeSockets.length > 0
      ? [...new Set(eyeSockets.map((s) => s.side).filter((s) => s === 'L' || s === 'R' || s === 'C'))]
      : ['L', 'R'];

  return createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: round6(vs),
    speciesRigTarget: `${arch}_creature`,
    speciesClade: clade,
    channels: {
      eyelids: {
        socketRefs: socketRefs.length > 0 ? socketRefs : ['L', 'R'],
        eyelidHex,
      },
      overlays: {
        eyeGlowHex,
      },
    },
  });
}

function extractTypedArray(attr) {
  if (!attr) return null;
  if (ArrayBuffer.isView(attr) || Array.isArray(attr)) return attr;
  if (attr.array && (ArrayBuffer.isView(attr.array) || Array.isArray(attr.array))) {
    return attr.array;
  }
  return null;
}

/**
 * Uniformly extract all triangle buffers from any legacy visual `object3D`
 * (supports both `object3D.buffers` and Three-like `object3D.children[].geometry`).
 */
function extractSourceBuffers(rootObj) {
  const out = [];
  if (!rootObj || typeof rootObj !== 'object') return out;

  if (Array.isArray(rootObj.buffers) && rootObj.buffers.length > 0) {
    for (let i = 0; i < rootObj.buffers.length; i += 1) {
      const b = rootObj.buffers[i];
      if (!b || !b.positions || b.positions.length < 9) continue;
      out.push({
        materialKey: b.materialKey || b.sharedMaterialKey || '',
        positions: b.positions,
        normals: b.normals || null,
        colors: b.colors || null,
        uvs: b.uvs || null,
        indices: b.indices || null,
        offsetX: 0,
        offsetY: 0,
        offsetZ: 0,
      });
    }
    if (out.length > 0) return out;
  }

  const walk = (node, ox, oy, oz, seen) => {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    const nx = ox + Number(node.position?.x || 0);
    const ny = oy + Number(node.position?.y || 0);
    const nz = oz + Number(node.position?.z || 0);
    const matKey =
      node.materialKey ||
      node.sharedMaterialKey ||
      node.material?.key ||
      node.material?.name ||
      node.channelRole ||
      '';

    const geo = node.geometry || (node.attributes ? node : null);
    if (geo) {
      const pos = extractTypedArray(geo.positions || geo.attributes?.position);
      if (pos && pos.length >= 9) {
        const norm = extractTypedArray(geo.normals || geo.attributes?.normal);
        const col = extractTypedArray(geo.colors || geo.attributes?.color);
        const uv = extractTypedArray(geo.uvs || geo.attributes?.uv);
        const idx = extractTypedArray(geo.indices || geo.index);
        out.push({
          materialKey: matKey,
          positions: pos,
          normals: norm,
          colors: col,
          uvs: uv,
          indices: idx,
          offsetX: nx,
          offsetY: ny,
          offsetZ: nz,
        });
      }
    }

    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) {
        walk(node.children[i], nx, ny, nz, seen);
      }
    }
  };

  walk(rootObj, 0, 0, 0, new Set());
  return out;
}

function countSourceTriangles(buffers) {
  let total = 0;
  for (let i = 0; i < buffers.length; i += 1) {
    const b = buffers[i];
    if (b.indices && b.indices.length >= 3) {
      total += Math.floor(b.indices.length / 3);
    } else if (b.positions && b.positions.length >= 9) {
      total += Math.floor(b.positions.length / 9);
    }
  }
  return total;
}

function computeSourceVertexBounds(buffers, fallbackBounds = null) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let found = false;

  for (let bi = 0; bi < buffers.length; bi += 1) {
    const b = buffers[bi];
    const p = b.positions;
    const ox = b.offsetX || 0;
    const oy = b.offsetY || 0;
    const oz = b.offsetZ || 0;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i] + ox;
      const y = p[i + 1] + oy;
      const z = p[i + 2] + oz;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
      found = true;
    }
  }

  if (!found) {
    if (validBounds(fallbackBounds)) {
      return {
        min: { ...fallbackBounds.min },
        max: { ...fallbackBounds.max },
      };
    }
    return { min: { x: -0.3, y: 0, z: -0.3 }, max: { x: 0.3, y: 1.0, z: 0.3 } };
  }
  return {
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: maxY, z: maxZ },
  };
}

function buildBoneDefsForArchetype(archetype, bounds) {
  const minX = bounds.min.x;
  const maxX = bounds.max.x;
  const minY = bounds.min.y;
  const maxY = bounds.max.y;
  const minZ = bounds.min.z;
  const maxZ = bounds.max.z;
  const W = Math.max(0.04, maxX - minX);
  const H = Math.max(0.04, maxY - minY);
  const D = Math.max(0.04, maxZ - minZ);
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;

  const defs = [];
  const add = (name, parent, wx, wy, wz) => {
    defs.push({ name, parent, worldPivot: { x: round6(wx), y: round6(wy), z: round6(wz) } });
  };

  if (archetype === 'biped' || archetype === 'colossal_boss') {
    add('pelvis', 'root', cx, minY + 0.44 * H, cz);
    add('torso', 'pelvis', cx, minY + 0.54 * H, cz);
    add('neck_0', 'torso', cx, minY + 0.74 * H, cz + 0.02 * D);
    add('head', 'neck_0', cx, minY + 0.78 * H, cz + 0.03 * D);
    add('arm_L_upper', 'torso', cx - 0.24 * W, minY + 0.72 * H, cz);
    add('arm_L_lower', 'arm_L_upper', cx - 0.28 * W, minY + 0.54 * H, cz);
    add('arm_R_upper', 'torso', cx + 0.24 * W, minY + 0.72 * H, cz);
    add('arm_R_lower', 'arm_R_upper', cx + 0.28 * W, minY + 0.54 * H, cz);
    add('leg_L_upper', 'pelvis', cx - 0.14 * W, minY + 0.44 * H, cz);
    add('leg_L_lower', 'leg_L_upper', cx - 0.14 * W, minY + 0.22 * H, cz);
    add('foot_L', 'leg_L_lower', cx - 0.14 * W, minY, cz);
    add('leg_R_upper', 'pelvis', cx + 0.14 * W, minY + 0.44 * H, cz);
    add('leg_R_lower', 'leg_R_upper', cx + 0.14 * W, minY + 0.22 * H, cz);
    add('foot_R', 'leg_R_lower', cx + 0.14 * W, minY, cz);
    add('tail_0', 'pelvis', cx, minY + 0.44 * H, minZ + 0.18 * D);
  } else if (archetype === 'avian_winged') {
    add('pelvis', 'root', cx, minY + 0.38 * H, cz - 0.04 * D);
    add('torso', 'pelvis', cx, minY + 0.48 * H, cz);
    add('neck_0', 'torso', cx, minY + 0.66 * H, minZ + 0.64 * D);
    add('head', 'neck_0', cx, minY + 0.72 * H, minZ + 0.70 * D);
    add('wing_L_shoulder', 'torso', cx - 0.18 * W, minY + 0.54 * H, cz);
    add('wing_R_shoulder', 'torso', cx + 0.18 * W, minY + 0.54 * H, cz);
    add('tail_0', 'pelvis', cx, minY + 0.44 * H, minZ + 0.22 * D);
    add('leg_L_upper', 'pelvis', cx - 0.14 * W, minY + 0.36 * H, cz);
    add('leg_L_lower', 'leg_L_upper', cx - 0.14 * W, minY + 0.18 * H, cz - 0.03 * D);
    add('foot_L', 'leg_L_lower', cx - 0.14 * W, minY, cz);
    add('leg_R_upper', 'pelvis', cx + 0.14 * W, minY + 0.36 * H, cz);
    add('leg_R_lower', 'leg_R_upper', cx + 0.14 * W, minY + 0.18 * H, cz - 0.03 * D);
    add('foot_R', 'leg_R_lower', cx + 0.14 * W, minY, cz);
  } else if (archetype === 'serpentine') {
    add('pelvis', 'root', cx, minY + 0.42 * H, minZ + 0.42 * D);
    add('torso', 'pelvis', cx, minY + 0.48 * H, minZ + 0.56 * D);
    add('neck_0', 'torso', cx, minY + 0.56 * H, minZ + 0.70 * D);
    add('head', 'neck_0', cx, minY + 0.62 * H, minZ + 0.80 * D);
    add('tail_0', 'pelvis', cx, minY + 0.38 * H, minZ + 0.28 * D);
    add('tail_1', 'tail_0', cx, minY + 0.34 * H, minZ + 0.16 * D);
    add('tail_2', 'tail_1', cx, minY + 0.30 * H, minZ + 0.06 * D);
  } else if (archetype === 'aquatic') {
    add('pelvis', 'root', cx, minY + 0.48 * H, cz);
    add('torso', 'pelvis', cx, minY + 0.50 * H, cz + 0.08 * D);
    add('head', 'torso', cx, minY + 0.52 * H, minZ + 0.74 * D);
    add('fin_L', 'torso', cx - 0.24 * W, minY + 0.44 * H, cz + 0.08 * D);
    add('fin_R', 'torso', cx + 0.24 * W, minY + 0.44 * H, cz + 0.08 * D);
    add('tail_0', 'pelvis', cx, minY + 0.48 * H, minZ + 0.30 * D);
    add('tail_1', 'tail_0', cx, minY + 0.48 * H, minZ + 0.14 * D);
  } else if (archetype === 'crustacean_arachnid') {
    add('pelvis', 'root', cx, minY + 0.44 * H, cz - 0.08 * D);
    add('torso', 'pelvis', cx, minY + 0.48 * H, cz + 0.06 * D);
    add('head', 'torso', cx, minY + 0.50 * H, minZ + 0.74 * D);
    add('tail_0', 'pelvis', cx, minY + 0.46 * H, minZ + 0.24 * D);
    for (let idx = 0; idx < 4; idx += 1) {
      const zFrac = 0.72 - idx * 0.16;
      const lz = minZ + zFrac * D;
      add(`leg_L_${idx}_upper`, 'torso', cx - 0.22 * W, minY + 0.42 * H, lz);
      add(`leg_L_${idx}_lower`, `leg_L_${idx}_upper`, cx - 0.38 * W, minY + 0.22 * H, lz);
      add(`leg_R_${idx}_upper`, 'torso', cx + 0.22 * W, minY + 0.42 * H, lz);
      add(`leg_R_${idx}_lower`, `leg_R_${idx}_upper`, cx + 0.38 * W, minY + 0.22 * H, lz);
    }
  } else if (archetype === 'floating_ethereal') {
    add('pelvis', 'root', cx, minY + 0.35 * H, cz);
    add('torso', 'pelvis', cx, minY + 0.48 * H, cz);
    add('head', 'torso', cx, minY + 0.72 * H, cz + 0.05 * D);
    add('core', 'torso', cx, minY + 0.50 * H, cz);
  } else {
    // Default: quadruped
    add('pelvis', 'root', cx, minY + 0.46 * H, cz - 0.16 * D);
    add('torso', 'pelvis', cx, minY + 0.50 * H, cz + 0.04 * D);
    add('neck_0', 'torso', cx, minY + 0.58 * H, minZ + 0.68 * D);
    add('head', 'neck_0', cx, minY + 0.64 * H, minZ + 0.76 * D);
    add('tail_0', 'pelvis', cx, minY + 0.50 * H, minZ + 0.18 * D);
    add('leg_FL_upper', 'torso', cx - 0.20 * W, minY + 0.42 * H, minZ + 0.68 * D);
    add('leg_FL_lower', 'leg_FL_upper', cx - 0.20 * W, minY + 0.21 * H, minZ + 0.68 * D);
    add('foot_FL', 'leg_FL_lower', cx - 0.20 * W, minY, minZ + 0.68 * D);
    add('leg_FR_upper', 'torso', cx + 0.20 * W, minY + 0.42 * H, minZ + 0.68 * D);
    add('leg_FR_lower', 'leg_FR_upper', cx + 0.20 * W, minY + 0.21 * H, minZ + 0.68 * D);
    add('foot_FR', 'leg_FR_lower', cx + 0.20 * W, minY, minZ + 0.68 * D);
    add('leg_BL_upper', 'pelvis', cx - 0.20 * W, minY + 0.42 * H, minZ + 0.28 * D);
    add('leg_BL_lower', 'leg_BL_upper', cx - 0.20 * W, minY + 0.21 * H, minZ + 0.25 * D);
    add('foot_BL', 'leg_BL_lower', cx - 0.20 * W, minY, minZ + 0.28 * D);
    add('leg_BR_upper', 'pelvis', cx + 0.20 * W, minY + 0.42 * H, minZ + 0.28 * D);
    add('leg_BR_lower', 'leg_BR_upper', cx + 0.20 * W, minY + 0.21 * H, minZ + 0.25 * D);
    add('foot_BR', 'leg_BR_lower', cx + 0.20 * W, minY, minZ + 0.28 * D);
  }

  return defs;
}

function classifyCentroidToBone(archetype, bounds, x, y, z, materialKey = '') {
  const minX = bounds.min.x;
  const maxX = bounds.max.x;
  const minY = bounds.min.y;
  const maxY = bounds.max.y;
  const minZ = bounds.min.z;
  const maxZ = bounds.max.z;
  const W = Math.max(0.04, maxX - minX);
  const H = Math.max(0.04, maxY - minY);
  const D = Math.max(0.04, maxZ - minZ);
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const v = (y - minY) / H;
  const w = (z - minZ) / D;
  const dx = x - cx;

  if (archetype === 'biped' || archetype === 'colossal_boss') {
    if (v >= 0.76) return 'head';
    if (v < 0.44) {
      if (dx < 0) return v >= 0.22 ? 'leg_L_upper' : 'leg_L_lower';
      return v >= 0.22 ? 'leg_R_upper' : 'leg_R_lower';
    }
    if (dx < -0.22 * W) return v >= 0.54 ? 'arm_L_upper' : 'arm_L_lower';
    if (dx > 0.22 * W) return v >= 0.54 ? 'arm_R_upper' : 'arm_R_lower';
    if (w < 0.16 && v < 0.56) return 'tail_0';
    return v < 0.52 ? 'pelvis' : 'torso';
  }

  if (archetype === 'avian_winged') {
    if (v < 0.36 && Math.abs(dx) <= 0.34 * W) {
      if (dx < 0) return v >= 0.18 ? 'leg_L_upper' : 'leg_L_lower';
      return v >= 0.18 ? 'leg_R_upper' : 'leg_R_lower';
    }
    if (dx < -0.22 * W && v >= 0.28) return 'wing_L_shoulder';
    if (dx > 0.22 * W && v >= 0.28) return 'wing_R_shoulder';
    if ((w >= 0.68 && v >= 0.54) || v >= 0.76) return 'head';
    if (w <= 0.22) return 'tail_0';
    return 'torso';
  }

  if (archetype === 'serpentine') {
    if (w >= 0.78) return 'head';
    if (w >= 0.62) return 'neck_0';
    if (w >= 0.46) return 'torso';
    if (w >= 0.34) return 'pelvis';
    if (w >= 0.20) return 'tail_0';
    if (w >= 0.10) return 'tail_1';
    return 'tail_2';
  }

  if (archetype === 'aquatic') {
    if (w >= 0.72) return 'head';
    if (w <= 0.16) return 'tail_1';
    if (w <= 0.32) return 'tail_0';
    if (dx < -0.26 * W) return 'fin_L';
    if (dx > 0.26 * W) return 'fin_R';
    return 'torso';
  }

  if (archetype === 'crustacean_arachnid') {
    if (Math.abs(dx) > 0.24 * W) {
      const idx = clamp(Math.floor((1 - w) * 4), 0, 3);
      const side = dx < 0 ? 'L' : 'R';
      return `leg_${side}_${idx}_${v >= 0.28 ? 'upper' : 'lower'}`;
    }
    if (w >= 0.74) return 'head';
    if (w <= 0.28) return 'tail_0';
    return 'torso';
  }

  if (archetype === 'floating_ethereal') {
    if (/emissive|core|glow|crystal/i.test(String(materialKey || ''))) return 'core';
    if (v >= 0.74) return 'head';
    return 'torso';
  }

  // Quadruped
  if (v < 0.42) {
    const fb = z >= cz ? 'F' : 'B';
    const lr = dx < 0 ? 'L' : 'R';
    return `leg_${fb}${lr}_${v >= 0.21 ? 'upper' : 'lower'}`;
  }
  if ((w >= 0.74 && v >= 0.42) || (v >= 0.78 && w >= 0.55)) return 'head';
  if (w >= 0.64 && w < 0.74 && v >= 0.48) return 'neck_0';
  if (w <= 0.18 && v >= 0.36) return 'tail_0';
  return w < 0.42 ? 'pelvis' : 'torso';
}

function createSkeletonNodesFromDefs(boneDefs, assetId, craftTier, bounds) {
  const byName = new Map();
  const root = {
    name: 'root',
    isBone: true,
    parentId: null,
    origin: { x: 0, y: 0, z: 0 },
    pivotLocal: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: [],
    children: [],
    assetId,
    craftTier,
    bounds,
    userData: { legacyRetrofitted: true },
  };
  byName.set('root', { node: root, worldPivot: { x: 0, y: 0, z: 0 } });

  for (let i = 0; i < boneDefs.length; i += 1) {
    const def = boneDefs[i];
    const parentRec = byName.get(def.parent) || byName.get('root');
    const pw = parentRec.worldPivot;
    const lx = round6(def.worldPivot.x - pw.x);
    const ly = round6(def.worldPivot.y - pw.y);
    const lz = round6(def.worldPivot.z - pw.z);
    const node = {
      name: def.name,
      isBone: true,
      parentId: parentRec.node.name,
      origin: { x: def.worldPivot.x, y: def.worldPivot.y, z: def.worldPivot.z },
      pivotLocal: { x: lx, y: ly, z: lz },
      position: { x: lx, y: ly, z: lz },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      buffers: [],
      children: [],
    };
    parentRec.node.children.push(node);
    byName.set(def.name, { node, worldPivot: def.worldPivot });
  }

  return { root, byName };
}

/**
 * Losslessly partition source triangle buffers into bone-local buffers using
 * a classifier callback `(cx, cy, cz, materialKey) => boneName`.
 * Preserves 100% of original triangles, vertex colors, normals, UVs, and materials.
 */
function partitionBuffersIntoBones(sourceBuffers, byName, classifyTri) {
  // Per-bone -> Map<bufIdx, accumulator>
  const boneBuckets = new Map();
  const boneLocalBounds = new Map();
  let inputTriangles = 0;
  let outputTriangles = 0;

  const ensureBucket = (boneName, bufIdx, srcBuf) => {
    let matMap = boneBuckets.get(boneName);
    if (!matMap) {
      matMap = new Map();
      boneBuckets.set(boneName, matMap);
    }
    let acc = matMap.get(bufIdx);
    if (!acc) {
      acc = {
        materialKey: srcBuf.materialKey,
        hasNormals: Boolean(srcBuf.normals && srcBuf.normals.length >= srcBuf.positions.length),
        hasColors: Boolean(srcBuf.colors && srcBuf.colors.length >= srcBuf.positions.length),
        hasUvs: Boolean(srcBuf.uvs && srcBuf.uvs.length >= (srcBuf.positions.length / 3) * 2),
        vertMap: new Map(),
        positions: [],
        normals: [],
        colors: [],
        uvs: [],
        indices: [],
      };
      matMap.set(bufIdx, acc);
    }
    return acc;
  };

  const updateLocalBounds = (boneName, lx, ly, lz) => {
    let b = boneLocalBounds.get(boneName);
    if (!b) {
      b = {
        min: { x: lx, y: ly, z: lz },
        max: { x: lx, y: ly, z: lz },
      };
      boneLocalBounds.set(boneName, b);
    } else {
      if (lx < b.min.x) b.min.x = lx;
      if (lx > b.max.x) b.max.x = lx;
      if (ly < b.min.y) b.min.y = ly;
      if (ly > b.max.y) b.max.y = ly;
      if (lz < b.min.z) b.min.z = lz;
      if (lz > b.max.z) b.max.z = lz;
    }
  };

  const fallbackBone = byName.has('torso') ? 'torso' : byName.has('pelvis') ? 'pelvis' : 'root';

  for (let bi = 0; bi < sourceBuffers.length; bi += 1) {
    const src = sourceBuffers[bi];
    const pos = src.positions;
    const norm = src.normals;
    const col = src.colors;
    const uv = src.uvs;
    const idx = src.indices;
    const ox = src.offsetX || 0;
    const oy = src.offsetY || 0;
    const oz = src.offsetZ || 0;
    const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(pos.length / 9);
    inputTriangles += triCount;

    for (let t = 0; t < triCount; t += 1) {
      const i0 = idx ? idx[t * 3] : t * 3;
      const i1 = idx ? idx[t * 3 + 1] : t * 3 + 1;
      const i2 = idx ? idx[t * 3 + 2] : t * 3 + 2;

      const x0 = pos[i0 * 3] + ox;
      const y0 = pos[i0 * 3 + 1] + oy;
      const z0 = pos[i0 * 3 + 2] + oz;
      const x1 = pos[i1 * 3] + ox;
      const y1 = pos[i1 * 3 + 1] + oy;
      const z1 = pos[i1 * 3 + 2] + oz;
      const x2 = pos[i2 * 3] + ox;
      const y2 = pos[i2 * 3 + 1] + oy;
      const z2 = pos[i2 * 3 + 2] + oz;

      const cx = (x0 + x1 + x2) / 3;
      const cy = (y0 + y1 + y2) / 3;
      const cz = (z0 + z1 + z2) / 3;

      let boneName = classifyTri(cx, cy, cz, src.materialKey);
      if (!byName.has(boneName)) boneName = fallbackBone;
      const boneRec = byName.get(boneName);
      const wp = boneRec.worldPivot;
      const acc = ensureBucket(boneName, bi, src);

      const verts = [i0, i1, i2];
      for (let k = 0; k < 3; k += 1) {
        const vi = verts[k];
        let mapped = acc.vertMap.get(vi);
        if (mapped === undefined) {
          mapped = acc.positions.length / 3;
          acc.vertMap.set(vi, mapped);
          const lx = pos[vi * 3] + ox - wp.x;
          const ly = pos[vi * 3 + 1] + oy - wp.y;
          const lz = pos[vi * 3 + 2] + oz - wp.z;
          acc.positions.push(lx, ly, lz);
          updateLocalBounds(boneName, lx, ly, lz);
          if (acc.hasNormals) {
            acc.normals.push(norm[vi * 3], norm[vi * 3 + 1], norm[vi * 3 + 2]);
          }
          if (acc.hasColors) {
            acc.colors.push(col[vi * 3], col[vi * 3 + 1], col[vi * 3 + 2]);
          }
          if (acc.hasUvs) {
            acc.uvs.push(uv[vi * 2], uv[vi * 2 + 1]);
          }
        }
        acc.indices.push(mapped);
      }
      outputTriangles += 1;
    }
  }

  for (const [boneName, matMap] of boneBuckets.entries()) {
    const boneRec = byName.get(boneName);
    if (!boneRec) continue;
    for (const acc of matMap.values()) {
      if (acc.indices.length < 3) continue;
      const vertexCount = acc.positions.length / 3;
      const triangleCount = acc.indices.length / 3;
      const IndexCtor = vertexCount > 65535 ? Uint32Array : Uint16Array;
      const outBuf = {
        materialKey: acc.materialKey,
        positions: new Float32Array(acc.positions),
        ...(acc.hasNormals ? { normals: new Float32Array(acc.normals) } : {}),
        ...(acc.hasColors ? { colors: new Float32Array(acc.colors) } : {}),
        ...(acc.hasUvs ? { uvs: new Float32Array(acc.uvs) } : {}),
        indices: new IndexCtor(acc.indices),
        vertexCount,
        triangleCount,
      };
      boneRec.node.buffers.push(outBuf);
    }
  }

  return { inputTriangles, outputTriangles, lostTriangles: inputTriangles - outputTriangles, boneLocalBounds };
}

/**
 * Losslessly partition flat legacy mesh buffers into an articulated anatomical skeleton.
 */
export function partitionLegacyBuffersToSkeleton(
  sourceBuffers,
  fallbackBounds,
  archetype,
  assetId = 'legacy_creature',
  craftTier = 'v2_sculpted'
) {
  const bounds = computeSourceVertexBounds(sourceBuffers, fallbackBounds);
  const boneDefs = buildBoneDefsForArchetype(archetype, bounds);
  const { root, byName } = createSkeletonNodesFromDefs(boneDefs, assetId, craftTier, bounds);
  const partStats = partitionBuffersIntoBones(sourceBuffers, byName, (cx, cy, cz, matKey) =>
    classifyCentroidToBone(archetype, bounds, cx, cy, cz, matKey)
  );
  return { root, byName, bounds, ...partStats };
}

function pointToBoxDistSq(x, y, z, box) {
  const dx = x < box.min.x ? box.min.x - x : x > box.max.x ? x - box.max.x : 0;
  const dy = y < box.min.y ? box.min.y - y : y > box.max.y ? y - box.max.y : 0;
  const dz = z < box.min.z ? box.min.z - z : z > box.max.z ? z - box.max.z : 0;
  return dx * dx + dy * dy + dz * dz;
}

/**
 * Normalize named-group legacy articulated monsters (`articulatedMonsterMesher`)
 * onto canonical hierarchical bone names while preserving 100% of root.buffers triangles.
 */
function retrofitNamedGroupArticulated(rawHandle, archetype, assetId, craftTier) {
  const rawObj = rawHandle.object3D;
  const sourceBuffers = extractSourceBuffers(rawObj);
  const bounds = computeSourceVertexBounds(sourceBuffers, rawHandle.bounds || rawObj.bounds);
  const minY = bounds.min.y;
  const cz = (bounds.min.z + bounds.max.z) * 0.5;

  const legacyJoints = [];
  for (let i = 0; i < rawObj.children.length; i += 1) {
    const ch = rawObj.children[i];
    if (!ch || !ch.jointId) continue;
    const bp = ch.bindPosition || ch.position || { x: 0, y: 0, z: 0 };
    const mb = ch.mesh?.bounds;
    const worldBox = validBounds(mb)
      ? {
          min: { x: mb.min.x + bp.x, y: mb.min.y + bp.y, z: mb.min.z + bp.z },
          max: { x: mb.max.x + bp.x, y: mb.max.y + bp.y, z: mb.max.z + bp.z },
        }
      : {
          min: { x: bp.x - 0.12, y: bp.y - 0.12, z: bp.z - 0.12 },
          max: { x: bp.x + 0.12, y: bp.y + 0.12, z: bp.z + 0.12 },
        };
    const vol =
      Math.max(1e-4, worldBox.max.x - worldBox.min.x) *
      Math.max(1e-4, worldBox.max.y - worldBox.min.y) *
      Math.max(1e-4, worldBox.max.z - worldBox.min.z);
    legacyJoints.push({
      jointId: ch.jointId,
      bindPosition: { x: bp.x, y: bp.y, z: bp.z },
      worldBox,
      volume: vol,
    });
  }

  const byLegacyId = new Map(legacyJoints.map((j) => [j.jointId, j]));
  const torsoRef = byLegacyId.get('torso')?.bindPosition || {
    x: 0,
    y: minY + (bounds.max.y - minY) * 0.45,
    z: cz,
  };

  const boneDefs = [];
  const added = new Set();
  const add = (name, parent, wx, wy, wz) => {
    if (added.has(name)) return;
    added.add(name);
    boneDefs.push({ name, parent, worldPivot: { x: round6(wx), y: round6(wy), z: round6(wz) } });
  };

  add('pelvis', 'root', torsoRef.x, torsoRef.y, torsoRef.z);
  add('torso', 'pelvis', torsoRef.x, torsoRef.y, torsoRef.z);

  if (byLegacyId.has('neckAux')) {
    const p = byLegacyId.get('neckAux').bindPosition;
    add('neck_0', 'torso', p.x, p.y, p.z);
  }
  if (byLegacyId.has('head')) {
    const p = byLegacyId.get('head').bindPosition;
    add('head', added.has('neck_0') ? 'neck_0' : 'torso', p.x, p.y, p.z);
  } else {
    add('head', 'torso', torsoRef.x, minY + (bounds.max.y - minY) * 0.78, bounds.max.z * 0.5);
  }
  if (byLegacyId.has('armL')) {
    const p = byLegacyId.get('armL').bindPosition;
    add('arm_L_upper', 'torso', p.x, p.y, p.z);
    add('arm_L_lower', 'arm_L_upper', p.x, minY + (p.y - minY) * 0.58, p.z);
  }
  if (byLegacyId.has('armR')) {
    const p = byLegacyId.get('armR').bindPosition;
    add('arm_R_upper', 'torso', p.x, p.y, p.z);
    add('arm_R_lower', 'arm_R_upper', p.x, minY + (p.y - minY) * 0.58, p.z);
  }
  if (byLegacyId.has('wingL')) {
    const p = byLegacyId.get('wingL').bindPosition;
    add('wing_L_shoulder', 'torso', p.x, p.y, p.z);
  }
  if (byLegacyId.has('wingR')) {
    const p = byLegacyId.get('wingR').bindPosition;
    add('wing_R_shoulder', 'torso', p.x, p.y, p.z);
  }
  if (byLegacyId.has('tail')) {
    const p = byLegacyId.get('tail').bindPosition;
    add('tail_0', 'pelvis', p.x, p.y, p.z);
  }

  const isQuad = archetype === 'quadruped';
  const kneeYByLegacy = new Map();
  for (const sideKey of ['legL', 'legR']) {
    if (!byLegacyId.has(sideKey)) continue;
    const lj = byLegacyId.get(sideKey);
    const p = lj.bindPosition;
    const side = sideKey === 'legL' ? 'L' : 'R';
    const kneeY = minY + Math.max(0.04, (p.y - minY) * 0.5);
    kneeYByLegacy.set(sideKey, kneeY);
    if (isQuad) {
      const fz = cz + Math.max(0.06, (bounds.max.z - bounds.min.z) * 0.22);
      const bz = cz - Math.max(0.06, (bounds.max.z - bounds.min.z) * 0.22);
      add(`leg_F${side}_upper`, 'torso', p.x, p.y, fz);
      add(`leg_F${side}_lower`, `leg_F${side}_upper`, p.x, kneeY, fz);
      add(`foot_F${side}`, `leg_F${side}_lower`, p.x, minY, fz);
      add(`leg_B${side}_upper`, 'pelvis', p.x, p.y, bz);
      add(`leg_B${side}_lower`, `leg_B${side}_upper`, p.x, kneeY, bz);
      add(`foot_B${side}`, `leg_B${side}_lower`, p.x, minY, bz);
    } else {
      add(`leg_${side}_upper`, 'pelvis', p.x, p.y, p.z);
      add(`leg_${side}_lower`, `leg_${side}_upper`, p.x, kneeY, p.z);
      add(`foot_${side}`, `leg_${side}_lower`, p.x, minY, p.z);
    }
  }

  const { root, byName } = createSkeletonNodesFromDefs(boneDefs, assetId, craftTier, bounds);
  const partStats = partitionBuffersIntoBones(sourceBuffers, byName, (cx, cy, czTri) => {
    let bestJoint = null;
    let bestDist = Infinity;
    let bestVol = Infinity;
    for (let i = 0; i < legacyJoints.length; i += 1) {
      const lj = legacyJoints[i];
      const d = pointToBoxDistSq(cx, cy, czTri, lj.worldBox);
      if (d < bestDist - 1e-8 || (Math.abs(d - bestDist) <= 1e-8 && lj.volume < bestVol)) {
        bestDist = d;
        bestVol = lj.volume;
        bestJoint = lj;
      }
    }
    const jid = bestJoint?.jointId || 'torso';
    if (jid === 'torso') return 'torso';
    if (jid === 'head') return 'head';
    if (jid === 'neckAux') return 'neck_0';
    if (jid === 'tail') return 'tail_0';
    if (jid === 'wingL') return 'wing_L_shoulder';
    if (jid === 'wingR') return 'wing_R_shoulder';
    if (jid === 'armL' || jid === 'armR') {
      const side = jid === 'armL' ? 'L' : 'R';
      const elbowY = minY + (bestJoint.bindPosition.y - minY) * 0.58;
      return cy >= elbowY ? `arm_${side}_upper` : `arm_${side}_lower`;
    }
    if (jid === 'legL' || jid === 'legR') {
      const side = jid === 'legL' ? 'L' : 'R';
      const kneeY = kneeYByLegacy.get(jid) ?? minY + (bounds.max.y - minY) * 0.24;
      const seg = cy >= kneeY ? 'upper' : 'lower';
      if (isQuad) {
        const fb = czTri >= cz ? 'F' : 'B';
        return `leg_${fb}${side}_${seg}`;
      }
      return `leg_${side}_${seg}`;
    }
    return 'torso';
  });

  return { root, byName, bounds, ...partStats };
}

function buildNormalizedBonesMap(rootObj, existingJoints = null) {
  const bones = {};
  const walk = (node, seen) => {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    if (node.name && !node.isMesh) {
      bones[node.name] = node;
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) {
        walk(node.children[i], seen);
      }
    }
  };
  walk(rootObj, new Set());
  if (existingJoints && typeof existingJoints === 'object') {
    for (const [k, v] of Object.entries(existingJoints)) {
      if (v && !bones[k]) bones[k] = v;
    }
  }
  // Standard lowercase convenience aliases (`leg_fl/fr/bl/br`, `leg_l/r`, `arm_l/r`, `wing_l/r`, `tail_0`)
  const aliasPairs = [
    ['leg_fl', 'leg_FL_upper'],
    ['leg_fr', 'leg_FR_upper'],
    ['leg_bl', 'leg_BL_upper'],
    ['leg_br', 'leg_BR_upper'],
    ['leg_l', 'leg_L_upper'],
    ['leg_r', 'leg_R_upper'],
    ['arm_l', 'arm_L_upper'],
    ['arm_r', 'arm_R_upper'],
    ['wing_l', 'wing_L_shoulder'],
    ['wing_r', 'wing_R_shoulder'],
  ];
  for (let i = 0; i < aliasPairs.length; i += 1) {
    const [alias, canonical] = aliasPairs[i];
    if (!bones[alias] && bones[canonical]) {
      bones[alias] = bones[canonical];
    }
  }
  return bones;
}

function computeBoneBufferLocalBounds(boneNode) {
  if (!boneNode || !Array.isArray(boneNode.buffers) || boneNode.buffers.length === 0) return null;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let found = false;
  for (let bi = 0; bi < boneNode.buffers.length; bi += 1) {
    const p = boneNode.buffers[bi]?.positions;
    if (!p) continue;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i];
      const y = p[i + 1];
      const z = p[i + 2];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
      found = true;
    }
  }
  return found ? { min: { x: minX, y: minY, z: minZ }, max: { x: maxX, y: maxY, z: maxZ } } : null;
}

function syncBoneNodeToObject3D(node) {
  const obj = node?.object3D;
  if (!obj) return;
  if (obj.position && node.position) {
    obj.position.x = node.position.x;
    obj.position.y = node.position.y;
    obj.position.z = node.position.z;
  }
  if (obj.rotation && node.rotation) {
    obj.rotation.x = node.rotation.x;
    obj.rotation.y = node.rotation.y;
    obj.rotation.z = node.rotation.z;
  }
  if (obj.scale && node.scale) {
    obj.scale.x = node.scale.x;
    obj.scale.y = node.scale.y;
    obj.scale.z = node.scale.z;
  }
}

/**
 * Build unified procedural `animate(t, clip, opts)` for retrofitted legacy skeletons.
 * Auto-detects `(t, clip, opts)` and `(clip, t)` signatures and syncs both pure-data
 * bones and any bound Three.js `node.object3D` pivots.
 */
function createUnifiedLegacyAnimator(bones, bounds, motionProfile, assetId) {
  const archetype = motionProfile?.archetype || 'quadruped';
  const heightM = validBounds(bounds) ? Math.max(0.08, bounds.max.y - bounds.min.y) : 1.0;
  const lengthM = validBounds(bounds) ? Math.max(0.08, bounds.max.z - bounds.min.z) : 1.0;
  let dna;
  try {
    dna = motionDNA(motionProfile || { archetype }, archetype, { id: assetId, heightM, lengthM });
  } catch {
    dna = motionDNA({ archetype: 'quadruped' }, 'quadruped', { id: assetId, heightM, lengthM });
  }
  const styleKey = dna.attackStyle || inferAttackStyle(assetId, archetype);
  const styleKin = ATTACK_STYLES[styleKey] || ATTACK_STYLES.nimble_stab;
  const seedPhase = phaseFor(assetId || 'legacy');
  const isAvian = archetype === 'avian_winged';
  const bipedKneeSign = isAvian ? -1 : 1;

  const uniqueBones = [...new Set(Object.values(bones))];
  const restByBone = new Map();
  for (let i = 0; i < uniqueBones.length; i += 1) {
    const b = uniqueBones[i];
    restByBone.set(b, {
      px: Number(b.pivotLocal?.x ?? b.position?.x ?? 0),
      py: Number(b.pivotLocal?.y ?? b.position?.y ?? 0),
      pz: Number(b.pivotLocal?.z ?? b.position?.z ?? 0),
    });
  }

  const resetBone = (b) => {
    const r = restByBone.get(b);
    if (b.position && r) {
      b.position.x = r.px;
      b.position.y = r.py;
      b.position.z = r.pz;
    }
    if (b.rotation) {
      b.rotation.x = 0;
      b.rotation.y = 0;
      b.rotation.z = 0;
    }
    if (b.scale) {
      b.scale.x = 1;
      b.scale.y = 1;
      b.scale.z = 1;
    }
  };

  const setRot = (name, rx = 0, ry = 0, rz = 0) => {
    const b = bones[name];
    if (!b || !b.rotation) return;
    b.rotation.x = rx;
    b.rotation.y = ry;
    b.rotation.z = rz;
  };

  const addPos = (name, dx = 0, dy = 0, dz = 0) => {
    const b = bones[name];
    const r = restByBone.get(b);
    if (!b || !b.position || !r) return;
    b.position.x = r.px + dx;
    b.position.y = r.py + dy;
    b.position.z = r.pz + dz;
  };

  const setScale = (name, sx = 1, sy = 1, sz = 1) => {
    const b = bones[name];
    if (!b || !b.scale) return;
    b.scale.x = sx;
    b.scale.y = sy;
    b.scale.z = sz;
  };

  return function animateLegacy(argA = 0, argB = 'idle', _opts = null) {
    let timeSec = 0;
    let clipRaw = 'idle';
    if (typeof argA === 'string') {
      clipRaw = argA;
      timeSec = Number.isFinite(argB) ? argB : 0;
    } else {
      timeSec = Number.isFinite(argA) ? argA : 0;
      clipRaw = typeof argB === 'string' && argB ? argB : 'idle';
    }
    const clip = clipRaw.trim().toLowerCase();

    for (let i = 0; i < uniqueBones.length; i += 1) {
      resetBone(uniqueBones[i]);
    }

    const breathPhase = timeSec * dna.breathHz * Math.PI * 2 + seedPhase;
    const strideHz = clip === 'run' || clip === 'attack_charge' ? dna.strideHz * 1.6 : dna.strideHz;
    const gaitPhase = timeSec * strideHz * Math.PI * 2;
    const s = Math.sin(gaitPhase);
    const c = Math.cos(gaitPhase);
    const bSin = Math.sin(breathPhase);
    const bCos = Math.cos(breathPhase);

    if (clip === 'idle' || clip === 'doze') {
      // Calm resting stance: zero leg jitter, gentle torso breathing & head curiosity
      const breatheY = Math.min(0.008, heightM * 0.008) * bSin;
      addPos('pelvis', 0, breatheY * 0.35, 0);
      setRot('torso', 0.025 * bSin, 0.02 * bCos, 0);
      setRot('neck_0', 0.03 * bSin, 0.05 * Math.sin(breathPhase * 0.5), 0);
      setRot('head', (clip === 'doze' ? 0.24 : 0.03) + 0.04 * bSin, 0.09 * Math.sin(breathPhase * 0.5), 0);
      setRot('tail_0', 0.04 * bSin, 0.14 * Math.sin(breathPhase * 0.8), 0);
      setRot('tail_1', 0, 0.18 * Math.sin(breathPhase * 0.8 - 0.6), 0);
      setRot('tail_2', 0, 0.22 * Math.sin(breathPhase * 0.8 - 1.2), 0);
      if (bones.core) {
        const sy = 1 + 0.06 * bSin;
        const inv = 1 / Math.sqrt(sy);
        setScale('torso', inv, sy, inv);
        addPos('core', 0, 0.02 * heightM * bCos, 0);
      }
    } else if (clip === 'walk' || clip === 'run' || clip === 'prowl' || clip === 'backstep' || clip === 'swim' || clip === 'dive') {
      const amp = clip === 'run' ? 1.35 : clip === 'prowl' ? 0.72 : 1.0;
      const dirSign = clip === 'backstep' ? -1 : 1;
      const bounce = Math.abs(Math.sin(gaitPhase)) * 0.035 * heightM * amp;
      const prowlDrop = clip === 'prowl' ? -0.06 * heightM : 0;
      addPos('pelvis', 0, bounce + prowlDrop, 0);
      setRot('pelvis', clip === 'prowl' ? 0.12 : 0.04 * amp, 0.04 * s, 0.03 * c);
      setRot('torso', 0.05 * amp + 0.03 * c, -0.06 * s, 0);
      setRot('neck_0', -0.04 * c, 0.04 * s, 0);
      setRot('head', -0.04 * c, -0.04 * s, 0);

      // Biped / Avian legs
      const legAmp = 0.48 * amp * dirSign;
      setRot('leg_L_upper', legAmp * s, 0, 0);
      setRot('leg_R_upper', -legAmp * s, 0, 0);
      setRot('leg_L_lower', bipedKneeSign * Math.max(0, -s) * 0.56 * amp, 0, 0);
      setRot('leg_R_lower', bipedKneeSign * Math.max(0, s) * 0.56 * amp, 0, 0);

      // Biped arms (elbows strictly <= 0!)
      setRot('arm_L_upper', -0.45 * amp * s, 0, 0.06);
      setRot('arm_R_upper', 0.45 * amp * s, 0, -0.06);
      setRot('arm_L_lower', -0.25 - 0.18 * Math.max(0, s), 0, 0);
      setRot('arm_R_lower', -0.25 - 0.18 * Math.max(0, -s), 0, 0);

      // Quadruped legs (front carpus >= 0, hind hock <= 0)
      setRot('leg_FL_upper', legAmp * s, 0, 0);
      setRot('leg_FR_upper', -legAmp * s, 0, 0);
      setRot('leg_FL_lower', Math.max(0, -s) * 0.52 * amp, 0, 0);
      setRot('leg_FR_lower', Math.max(0, s) * 0.52 * amp, 0, 0);
      setRot('leg_BL_upper', -legAmp * s, 0, 0);
      setRot('leg_BR_upper', legAmp * s, 0, 0);
      setRot('leg_BL_lower', -Math.max(0, s) * 0.48 * amp, 0, 0);
      setRot('leg_BR_lower', -Math.max(0, -s) * 0.48 * amp, 0, 0);

      // Arachnid 8 legs
      for (let i = 0; i < 4; i += 1) {
        const pL = gaitPhase + i * 1.4;
        const pR = pL + Math.PI;
        setRot(`leg_L_${i}_upper`, 0, 0.22 * Math.cos(pL), -0.18 * Math.max(0, Math.sin(pL)));
        setRot(`leg_L_${i}_lower`, 0, 0, 0.22 * Math.max(0, Math.sin(pL)));
        setRot(`leg_R_${i}_upper`, 0, -0.22 * Math.cos(pR), 0.18 * Math.max(0, Math.sin(pR)));
        setRot(`leg_R_${i}_lower`, 0, 0, -0.22 * Math.max(0, Math.sin(pR)));
      }

      // Aquatic / Serpentine tail & fin undulation
      const waveAmp = archetype === 'aquatic' || archetype === 'serpentine' ? 0.36 * amp : 0.22 * amp;
      setRot('fin_L', 0, 0.25 * s, -0.18 * c);
      setRot('fin_R', 0, -0.25 * s, 0.18 * c);
      setRot('tail_0', clip === 'dive' ? 0.25 : 0, waveAmp * Math.sin(gaitPhase - 0.5), 0);
      setRot('tail_1', 0, waveAmp * 1.25 * Math.sin(gaitPhase - 1.1), 0);
      setRot('tail_2', 0, waveAmp * 1.45 * Math.sin(gaitPhase - 1.7), 0);
      setRot('wing_L_shoulder', 0, 0, -0.14 * amp * Math.abs(s));
      setRot('wing_R_shoulder', 0, 0, 0.14 * amp * Math.abs(s));
    } else if (clip === 'fly' || clip === 'fly_flap' || clip === 'fly_glide' || clip === 'takeoff' || clip === 'land') {
      const glide = clip === 'fly_glide' ? 0.15 : 1.0;
      const flap = Math.sin(timeSec * dna.strideHz * 2.2 * Math.PI) * glide;
      addPos('pelvis', 0, 0.28 * heightM + 0.05 * heightM * flap, 0);
      setRot('torso', 0.14, 0, 0);
      setRot('wing_L_shoulder', 0, 0.15, -0.68 * flap - 0.18);
      setRot('wing_R_shoulder', 0, -0.15, 0.68 * flap + 0.18);
      setRot('leg_L_upper', -0.42, 0, 0);
      setRot('leg_R_upper', -0.42, 0, 0);
      setRot('leg_L_lower', bipedKneeSign * 0.55, 0, 0);
      setRot('leg_R_lower', bipedKneeSign * 0.55, 0, 0);
      setRot('tail_0', 0.18, 0.12 * c, 0);
    } else if (clip === 'attack' || clip.startsWith('attack_') || clip === 'special') {
      const cycle = Math.max(0.4, styleKin.windup + styleKin.strike + styleKin.recovery + 0.22);
      const localT = ((timeSec % cycle) + cycle) % cycle;
      let wind = 0;
      let strike = 0;
      if (localT < styleKin.windup) {
        wind = localT / Math.max(0.02, styleKin.windup);
      } else if (localT < styleKin.windup + styleKin.strike) {
        const u = (localT - styleKin.windup) / Math.max(0.02, styleKin.strike);
        wind = 1 - u;
        strike = u;
      } else if (localT < styleKin.windup + styleKin.strike + styleKin.recovery) {
        const u = (localT - styleKin.windup - styleKin.strike) / Math.max(0.02, styleKin.recovery);
        strike = 1 - u;
      }
      const lungeZ = (-0.08 * wind + styleKin.lungeFrac * 0.55 * strike) * lengthM;
      const dropY = Math.max(-0.14 * heightM, -styleKin.dropFrac * heightM * wind + 0.04 * heightM * strike);
      addPos('pelvis', 0, dropY, lungeZ);
      setRot('torso', -0.22 * wind + 0.36 * strike, -0.26 * wind + 0.34 * strike, 0);
      setRot('neck_0', -0.18 * wind + 0.28 * strike, 0, 0);
      setRot('head', -0.20 * wind + 0.32 * strike, -0.14 * wind + 0.22 * strike, 0);
      setRot('arm_L_upper', -1.15 * wind + 0.58 * strike, 0, 0.18 * wind);
      setRot('arm_R_upper', -1.25 * wind + 0.65 * strike, 0, -0.18 * wind);
      setRot('arm_L_lower', -0.45 * wind - 0.15 * strike, 0, 0);
      setRot('arm_R_lower', -0.45 * wind - 0.15 * strike, 0, 0);
      setRot('leg_FL_upper', -0.45 * wind + 0.35 * strike, 0, 0);
      setRot('leg_FR_upper', -0.35 * wind + 0.42 * strike, 0, 0);
      setRot('wing_L_shoulder', 0, 0, -0.62 * wind - 0.28 * strike);
      setRot('wing_R_shoulder', 0, 0, 0.62 * wind + 0.28 * strike);
      setRot('tail_0', 0.14 * strike, 0.56 * wind - 0.78 * strike, 0);
      if (bones.core) {
        const sy = clamp(1 - 0.22 * wind + 0.26 * strike, 0.74, 1.3);
        const inv = 1 / Math.sqrt(sy);
        setScale('torso', inv, sy, inv);
      }
    } else if (clip === 'sleep') {
      addPos('pelvis', 0, -0.14 * heightM + 0.008 * heightM * bSin, 0);
      setRot('pelvis', 0.12, 0, 0.16);
      setRot('torso', 0.16, 0, 0.08);
      setRot('head', 0.38 + 0.03 * bSin, 0.18, 0.22);
      setRot('leg_L_upper', -0.35, 0, 0);
      setRot('leg_R_upper', -0.35, 0, 0);
      setRot('leg_L_lower', bipedKneeSign * 0.55, 0, 0);
      setRot('leg_R_lower', bipedKneeSign * 0.55, 0, 0);
      setRot('leg_FL_upper', -0.52, 0, 0);
      setRot('leg_FR_upper', -0.52, 0, 0);
      setRot('leg_FL_lower', 0.78, 0, 0);
      setRot('leg_FR_lower', 0.78, 0, 0);
      setRot('leg_BL_upper', 0.48, 0, 0);
      setRot('leg_BR_upper', 0.48, 0, 0);
      setRot('leg_BL_lower', -0.68, 0, 0);
      setRot('leg_BR_lower', -0.68, 0, 0);
    } else if (clip === 'death' || clip === 'defeat') {
      const k = clamp(timeSec / 0.85, 0, 1);
      const sm = k * k * (3 - 2 * k);
      addPos('pelvis', 0, -0.18 * heightM * sm, 0);
      setRot('pelvis', 0, 0, 1.38 * sm);
      setRot('head', 0.35 * sm, 0, 0.25 * sm);
    } else if (clip === 'graze') {
      setRot('torso', 0.18, 0, 0);
      setRot('neck_0', 0.42 + 0.06 * bSin, 0, 0);
      setRot('head', 0.38 + 0.08 * Math.sin(timeSec * 4.5), 0.14 * bCos, 0);
    } else if (clip === 'roar') {
      const roar = Math.sin(timeSec * 3.0) ** 2;
      setRot('torso', -0.20 * roar, 0, 0);
      setRot('neck_0', -0.26 * roar, 0, 0);
      setRot('head', -0.32 * roar, 0, 0);
    } else if (clip === 'hit_flinch' || clip === 'stagger') {
      const flinch = Math.sin(Math.min(1, (timeSec % 0.8) / 0.4) * Math.PI);
      setRot('torso', -0.28 * flinch, 0, clip === 'stagger' ? 0.26 * Math.sin(timeSec * 9) : 0);
      setRot('head', -0.24 * flinch, 0.18 * flinch, 0);
    }

    for (let i = 0; i < uniqueBones.length; i += 1) {
      syncBoneNodeToObject3D(uniqueBones[i]);
    }
  };
}

/**
 * Non-destructively bind skeletal rig, normalized bones map, unified `animate()`,
 * `eyeSockets`, `expressionSpec`, `motionProfile`, `motionFit`, and `availableActions`
 * onto any legacy creature handle across all 3 buckets:
 *   1. Full-skeleton (`fam_*` / `c4_wildlife_*`, 16 entries)
 *   2. Named-group articulated (`articulatedMonsterMesher`, 15 entries)
 *   3. Flat merged mesh(es) (`ambientFauna`, `mhVoxelMesher`, `voxelRanchMesher`,
 *      `voxelSlowLifeMesher`, culture meshers, 289 entries)
 */
export function bindLegacyCreatureRig(rawHandle, options = {}) {
  if (!rawHandle || typeof rawHandle !== 'object') return rawHandle;

  const baseEntry = options.baseEntry || null;
  const activeEntry = options.activeEntry || null;
  const v2Descriptor = options.v2Descriptor || null;
  const assetId = activeEntry?.id || baseEntry?.id || rawHandle.assetId || 'legacy_creature';
  const archetype = resolveArchetype(activeEntry, baseEntry, rawHandle);
  const clade = inferClade(assetId, archetype, archetype);
  const motionProfile =
    v2Descriptor?.motionProfile || activeEntry?.motionProfile || rawHandle.motionProfile || { archetype };
  const motionFit = v2Descriptor?.motionFit || activeEntry?.motionFit || rawHandle.motionFit || null;
  const availableActions =
    v2Descriptor?.availableActions ||
    activeEntry?.availableActions ||
    rawHandle.availableActions ||
    DEFAULT_ACTIONS;
  const eyeless = isBiologicallyEyeless(baseEntry, activeEntry, rawHandle);
  const eyeProfile = v2Descriptor?.eyeProfile || activeEntry?.eyeProfile || rawHandle.eyeProfile || null;

  const rawObj = rawHandle.object3D || rawHandle.root || rawHandle.group || null;
  const isFullSkeleton = Boolean(
    rawHandle.joints && Object.keys(rawHandle.joints).length > 0 && rawObj?.isBone
  );
  const isNamedArticulated = Boolean(
    !isFullSkeleton &&
      rawObj?.joints &&
      Array.isArray(rawObj.children) &&
      rawObj.children.some((c) => c && typeof c.jointId === 'string')
  );

  // Bucket 1: Full-skeleton legacy creature (preserve skeleton & driver 100%, normalize bones + metadata)
  if (isFullSkeleton) {
    const bones = buildNormalizedBonesMap(rawObj, rawHandle.joints);
    const eyeBoneName = bones.head ? 'head' : bones.torso ? 'torso' : bones.body ? 'body' : 'root';
    const headLocalBounds = computeBoneBufferLocalBounds(bones[eyeBoneName]);
    const eyeSockets = deriveLegacyEyeSockets(
      activeEntry,
      baseEntry,
      headLocalBounds,
      rawHandle,
      eyeBoneName
    );
    const expressionSpec =
      v2Descriptor?.expressionSpec || deriveLegacyExpressionSpec(activeEntry, baseEntry, eyeSockets);
    const origAnimate = typeof rawHandle.animate === 'function' ? rawHandle.animate.bind(rawHandle) : null;
    const wrappedAnimate = origAnimate
      ? function unifiedFullSkeletonAnimate(a = 0, b = 'idle', opts) {
          if (typeof a === 'string') {
            return origAnimate(Number.isFinite(b) ? b : 0, a, opts);
          }
          return origAnimate(a, b, opts);
        }
      : createUnifiedLegacyAnimator(bones, rawHandle.bounds || rawObj.bounds, motionProfile, assetId);

    const outHandle = Object.create(Object.getPrototypeOf(rawHandle));
    Object.assign(outHandle, rawHandle, {
      bones,
      clade,
      motionProfile,
      ...(motionFit ? { motionFit } : {}),
      availableActions,
      eyeSockets,
      ...(eyeProfile ? { eyeProfile } : {}),
      eyeless,
      expressionSpec,
      animate: wrappedAnimate,
      isLegacyRetrofitted: true,
      retrofitBucket: 'full_skeleton',
    });
    return outHandle;
  }

  // Bucket 2 (named-group articulated) or Bucket 3 (flat unrigged mesh)
  const craftTier = rawHandle.craftTier || baseEntry?.craftTier || 'v2_sculpted';
  let rigged;
  let retrofitBucket;
  if (isNamedArticulated) {
    rigged = retrofitNamedGroupArticulated(rawHandle, archetype, assetId, craftTier);
    retrofitBucket = 'named_group_articulated';
  } else {
    const sourceBuffers = extractSourceBuffers(rawObj);
    rigged = partitionLegacyBuffersToSkeleton(
      sourceBuffers,
      rawHandle.bounds || rawObj?.bounds || baseEntry?.bounds,
      archetype,
      assetId,
      craftTier
    );
    retrofitBucket = 'spatial_partitioned';
  }

  const bones = buildNormalizedBonesMap(rigged.root);
  const headLocalBounds =
    rigged.boneLocalBounds.get('head') || computeBoneBufferLocalBounds(bones.head) || null;
  const eyeSockets = deriveLegacyEyeSockets(activeEntry, baseEntry, headLocalBounds, rawHandle);
  const expressionSpec =
    v2Descriptor?.expressionSpec || deriveLegacyExpressionSpec(activeEntry, baseEntry, eyeSockets);
  const animate = createUnifiedLegacyAnimator(bones, rigged.bounds, motionProfile, assetId);

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    try {
      rawHandle.dispose?.();
    } catch {
      // Idempotent teardown
    }
  };

  return {
    assetId,
    craftTier,
    archetype,
    clade,
    object3D: rigged.root,
    bounds: rigged.bounds,
    stats: {
      ...(rawHandle.stats || {}),
      triangleCount: rigged.outputTriangles,
      inputTriangles: rigged.inputTriangles,
      outputTriangles: rigged.outputTriangles,
      lostTriangles: rigged.lostTriangles,
      boneCount: rigged.byName.size,
    },
    triangleStats: Object.freeze({
      inputTriangles: rigged.inputTriangles,
      outputTriangles: rigged.outputTriangles,
      lostTriangles: rigged.lostTriangles,
    }),
    bones,
    joints: bones,
    motionProfile,
    ...(motionFit ? { motionFit } : {}),
    availableActions,
    ...(v2Descriptor?.actionAliases ? { actionAliases: v2Descriptor.actionAliases } : {}),
    eyeSockets,
    ...(eyeProfile ? { eyeProfile } : {}),
    eyeless,
    expressionSpec,
    animate,
    isLegacyRetrofitted: true,
    retrofitBucket,
    get disposed() {
      return disposed || Boolean(rawHandle.disposed);
    },
    isDisposed() {
      return disposed || Boolean(rawHandle.disposed);
    },
    dispose,
  };
}

/**
 * Create a frozen, zero-eager-build `styleVariants.v2` descriptor for a legacy
 * creature (`baseEntry`) paired with its active mastercraft entry (`activeEntry`).
 * Preserves 100% of `baseEntry`'s voxel silhouette and palette without rewriting models.
 */
export function retrofitLegacyCreatureEntry(baseEntry, activeEntry, spec = {}) {
  if (!baseEntry || typeof baseEntry !== 'object') return baseEntry;
  const ref = activeEntry && typeof activeEntry === 'object' ? activeEntry : baseEntry;
  const assetId = ref.id || baseEntry.id || 'legacy_creature';
  const archetype = resolveArchetype(ref, baseEntry);
  const clade = inferClade(assetId, archetype, archetype);

  const motionProfile = spec.useMotion || ref.motionProfile || baseEntry.motionProfile || Object.freeze({ archetype });
  const motionFit = spec.creatureMotionFit || ref.motionFit || baseEntry.motionFit || null;
  const availableActions =
    (Array.isArray(spec.plan?.actions) && spec.plan.actions.length > 0 ? spec.plan.actions : null) ||
    (Array.isArray(ref.availableActions) && ref.availableActions.length > 0 ? ref.availableActions : null) ||
    (Array.isArray(baseEntry.availableActions) && baseEntry.availableActions.length > 0
      ? baseEntry.availableActions
      : DEFAULT_ACTIONS);
  const actionAliases = spec.plan?.aliases || ref.actionAliases || baseEntry.actionAliases || null;
  const eyeless = isBiologicallyEyeless(baseEntry, ref);
  const eyeProfile = ref.eyeProfile || baseEntry.eyeProfile || null;
  const eyeSockets = deriveLegacyEyeSockets(ref, baseEntry);
  const expressionSpec = deriveLegacyExpressionSpec(ref, baseEntry, eyeSockets);
  const speciesTaxonomy = ref.speciesTaxonomy || baseEntry.speciesTaxonomy || null;

  const v2Descriptor = {
    ...baseEntry,
    id: assetId,
    name: baseEntry.name || ref.name || assetId,
    ...(ref.nameEn && !baseEntry.nameEn ? { nameEn: ref.nameEn } : {}),
    category: baseEntry.category || ref.category,
    craftTier: baseEntry.craftTier || 'v2_sculpted',
    styleVariant: 'v2',
    styleLabel: '版本 2 (风格变体)',
    isPrimaryStyle: false,
    isLegacyRetrofitted: true,
    clade,
    motionProfile,
    ...(motionFit ? { motionFit } : {}),
    availableActions,
    ...(actionAliases ? { actionAliases } : {}),
    ...(speciesTaxonomy ? { speciesTaxonomy } : {}),
    ...(eyeProfile ? { eyeProfile } : {}),
    eyeless,
    eyeSockets,
    expressionSpec,
    buildVisual(ctx = {}) {
      const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
      const rawHandle = baseEntry.buildVisual(safeCtx);
      return bindLegacyCreatureRig(rawHandle, {
        baseEntry,
        activeEntry: ref,
        spec,
        v2Descriptor: frozenV2,
      });
    },
  };

  // Keep descriptor strictly clean (no nested circular styleVariants inside v2)
  delete v2Descriptor.styleVariants;
  delete v2Descriptor.variantB;
  delete v2Descriptor.defaultStyleVariant;
  delete v2Descriptor.hasDualVariant;

  const frozenV2 = Object.freeze(v2Descriptor);
  return frozenV2;
}
