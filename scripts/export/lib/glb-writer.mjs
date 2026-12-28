/**
 * Zero-dependency glTF 2.0 binary (.glb) writer and binary inspector/validator.
 * Supports:
 *  - vertex-color mode (POSITION, NORMAL, COLOR_0, indices)
 *  - multi-page atlas mode (POSITION, NORMAL, TEXCOORD_0, embedded PNG images,
 *    FILTER_NEAREST + CLAMP_TO_EDGE samplers, per-page independent bindings for
 *    albedo_ao, mat_rg8_ba (mat_id), ao4, and coverage_emissive)
 *  - standard extension-free glTF PBR appearance + optional extras/sidecar texture refs
 *  - zero dangling/unreferenced images or textures
 *  - multi-LOD node trees (LOD0 / LOD1 / LOD2 with explicit layer tags),
 *    part hierarchies, glTF skins (JOINTS_0 / WEIGHTS_0 / inverseBindMatrices),
 *    explicit rigid `partToBone` mappings, and `socket_*` empty nodes
 *  - `inspectGlb(buffer)` lightweight binary parser & full structural validator
 */

import { loadSemanticMaterialTable, resolveSemanticMaterial } from './semantic-materials.mjs';

const GLB_MAGIC = 0x46546c67; // "glTF"
const GLB_VERSION = 2;
const CHUNK_TYPE_JSON = 0x4e4f534a; // "JSON"
const CHUNK_TYPE_BIN = 0x004e4942; // "BIN\0"

const COMPONENT_BYTE = 5120;
const COMPONENT_UNSIGNED_BYTE = 5121;
const COMPONENT_SHORT = 5122;
const COMPONENT_UNSIGNED_SHORT = 5123;
const COMPONENT_UNSIGNED_INT = 5125;
const COMPONENT_FLOAT = 5126;

const TARGET_ARRAY_BUFFER = 34962;
const TARGET_ELEMENT_ARRAY_BUFFER = 34963;

export const GLTF_FILTER_NEAREST = 9728;
export const GLTF_WRAP_CLAMP_TO_EDGE = 33071;

const PNG_SIG = Object.freeze([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const COMPONENT_BYTE_SIZES = Object.freeze({
  [COMPONENT_BYTE]: 1,
  [COMPONENT_UNSIGNED_BYTE]: 1,
  [COMPONENT_SHORT]: 2,
  [COMPONENT_UNSIGNED_SHORT]: 2,
  [COMPONENT_UNSIGNED_INT]: 4,
  [COMPONENT_FLOAT]: 4,
});

const ACCESSOR_TYPE_COMPONENTS = Object.freeze({
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16,
});

function align4(n) {
  return (n + 3) & ~3;
}

function buildMaterialSpec(materialKey) {
  const rawKey = String(materialKey || 'matte_voxel');
  const semTable = loadSemanticMaterialTable();
  const sem = resolveSemanticMaterial(rawKey, null, semTable);
  const semKey = sem.key;

  if (semKey === 'eye_luminous') {
    return {
      name: rawKey,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 1],
        metallicFactor: 0.0,
        roughnessFactor: 0.16,
      },
      emissiveFactor: [0.92, 0.92, 0.92],
      doubleSided: false,
      extras: {
        semanticMaterialId: sem.id,
        semanticMaterialKey: semKey,
        unknownMaterial: sem.unknown,
      },
    };
  }
  if (semKey === 'emissive_rune') {
    return {
      name: rawKey,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 1],
        metallicFactor: 0.0,
        roughnessFactor: 0.45,
      },
      emissiveFactor: [0.85, 0.72, 0.45],
      doubleSided: false,
      extras: {
        semanticMaterialId: sem.id,
        semanticMaterialKey: semKey,
        unknownMaterial: sem.unknown,
      },
    };
  }
  if (semKey === 'metal' || semKey === 'forged_metal' || semKey === 'brass' || semKey === 'iron') {
    return {
      name: rawKey,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 1],
        metallicFactor: semKey === 'brass' ? 0.88 : 0.82,
        roughnessFactor: semKey === 'brass' ? 0.3 : 0.36,
      },
      doubleSided: false,
      extras: {
        semanticMaterialId: sem.id,
        semanticMaterialKey: semKey,
        unknownMaterial: sem.unknown,
      },
    };
  }
  if (semKey === 'glass' || semKey === 'ice') {
    return {
      name: rawKey,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 0.72],
        metallicFactor: 0.05,
        roughnessFactor: semKey === 'ice' ? 0.18 : 0.14,
      },
      alphaMode: 'BLEND',
      doubleSided: true,
      extras: {
        semanticMaterialId: sem.id,
        semanticMaterialKey: semKey,
        unknownMaterial: sem.unknown,
      },
    };
  }
  if (semKey === 'glaze' || semKey === 'silk') {
    return {
      name: rawKey,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 1],
        metallicFactor: 0.05,
        roughnessFactor: 0.42,
      },
      doubleSided: false,
      extras: {
        semanticMaterialId: sem.id,
        semanticMaterialKey: semKey,
        unknownMaterial: sem.unknown,
      },
    };
  }
  return {
    name: rawKey,
    pbrMetallicRoughness: {
      baseColorFactor: [1, 1, 1, 1],
      metallicFactor: 0.0,
      roughnessFactor: 0.88,
    },
    doubleSided: false,
    extras: {
      semanticMaterialId: sem.id,
      semanticMaterialKey: semKey,
      unknownMaterial: sem.unknown,
    },
  };
}

function buildAtlasMaterialSpec(atlas, texIndices) {
  const bucket = String(atlas.bucket || 'opaque').toLowerCase();
  const {
    albedoTexIdx,
    matIdTexIdx,
    ao4TexIdx,
    coverageEmissiveTexIdx,
  } = texIndices;

  const pageTextures = { albedo_ao: albedoTexIdx };
  if (matIdTexIdx !== null) pageTextures.mat_rg8_ba = matIdTexIdx;
  if (ao4TexIdx !== null) pageTextures.ao4 = ao4TexIdx;
  if (coverageEmissiveTexIdx !== null) pageTextures.coverage_emissive = coverageEmissiveTexIdx;

  const extras = {
    matIdTextureIndex: matIdTexIdx,
    ...(matIdTexIdx !== null ? { matRg8BaTextureIndex: matIdTexIdx } : {}),
    ...(ao4TexIdx !== null ? { ao4TextureIndex: ao4TexIdx } : {}),
    ...(coverageEmissiveTexIdx !== null ? { coverageEmissiveTextureIndex: coverageEmissiveTexIdx } : {}),
    pageTextures,
    pageIndex: atlas.pageIndex ?? 0,
    renderBucket: bucket,
    atlasWidth: atlas.width,
    atlasHeight: atlas.height,
    gutterPx: atlas.gutterPx ?? 0,
    filterMode: 'NEAREST',
    wrapMode: 'CLAMP_TO_EDGE',
    ...(atlas.sidecarTextures ? { sidecarTextures: { ...atlas.sidecarTextures } } : {}),
  };

  const mat = {
    name: atlas.key,
    pbrMetallicRoughness: {
      baseColorFactor: bucket === 'translucent' ? [1, 1, 1, 0.76] : [1, 1, 1, 1],
      baseColorTexture: { index: albedoTexIdx },
      metallicFactor: bucket === 'translucent' ? 0.05 : 0.0,
      roughnessFactor: bucket === 'translucent' ? 0.14 : bucket === 'emissive' ? 0.45 : 0.88,
    },
    doubleSided: bucket === 'translucent',
    extras,
  };
  if (bucket === 'translucent') {
    mat.alphaMode = 'BLEND';
  } else if (bucket === 'emissive') {
    mat.emissiveFactor = [0.85, 0.72, 0.45];
    mat.emissiveTexture = { index: albedoTexIdx };
  }
  return mat;
}

function eulerXYZToQuat(rx, ry, rz) {
  const c1 = Math.cos(rx * 0.5);
  const c2 = Math.cos(ry * 0.5);
  const c3 = Math.cos(rz * 0.5);
  const s1 = Math.sin(rx * 0.5);
  const s2 = Math.sin(ry * 0.5);
  const s3 = Math.sin(rz * 0.5);
  return [
    s1 * c2 * c3 + c1 * s2 * s3,
    c1 * s2 * c3 - s1 * c2 * s3,
    c1 * c2 * s3 + s1 * s2 * c3,
    c1 * c2 * c3 - s1 * s2 * s3,
  ];
}

function normalizeRotation(rot) {
  if (!rot) return null;
  if (Array.isArray(rot)) {
    if (rot.length === 4) return rot;
    if (rot.length === 3) return eulerXYZToQuat(rot[0], rot[1], rot[2]);
    return null;
  }
  if (typeof rot === 'object') {
    if (typeof rot.w === 'number') {
      return [rot.x ?? 0, rot.y ?? 0, rot.z ?? 0, rot.w];
    }
    const rx = rot.x ?? 0;
    const ry = rot.y ?? 0;
    const rz = rot.z ?? 0;
    if (rx === 0 && ry === 0 && rz === 0) return null;
    return eulerXYZToQuat(rx, ry, rz);
  }
  return null;
}

function normalizeVec3(v) {
  if (!v) return null;
  if (Array.isArray(v) && v.length >= 3) {
    return [Number(v[0]) || 0, Number(v[1]) || 0, Number(v[2]) || 0];
  }
  if (typeof v === 'object') {
    return [Number(v.x) || 0, Number(v.y) || 0, Number(v.z) || 0];
  }
  return null;
}

function isNonZeroVec3(v) {
  return v && (Math.abs(v[0]) > 1e-7 || Math.abs(v[1]) > 1e-7 || Math.abs(v[2]) > 1e-7);
}

function isNonUnitScale(v) {
  return v && (Math.abs(v[0] - 1) > 1e-7 || Math.abs(v[1] - 1) > 1e-7 || Math.abs(v[2] - 1) > 1e-7);
}

function isNonIdentityQuat(q) {
  return q && (Math.abs(q[0]) > 1e-7 || Math.abs(q[1]) > 1e-7 || Math.abs(q[2]) > 1e-7 || Math.abs(q[3] - 1) > 1e-7);
}

function computeVec3MinMax(arr) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < arr.length; i += 3) {
    const x = arr[i];
    const y = arr[i + 1];
    const z = arr[i + 2];
    if (x < min[0]) min[0] = x;
    if (y < min[1]) min[1] = y;
    if (z < min[2]) min[2] = z;
    if (x > max[0]) max[0] = x;
    if (y > max[1]) max[1] = y;
    if (z > max[2]) max[2] = z;
  }
  return { min, max };
}

function buildIdentityMat4Array(jointCount) {
  const out = new Float32Array(jointCount * 16);
  for (let i = 0; i < jointCount; i += 1) {
    const base = i * 16;
    out[base] = 1;
    out[base + 5] = 1;
    out[base + 10] = 1;
    out[base + 15] = 1;
  }
  return out;
}

function collectUsedMaterialKeys(sceneInput) {
  const used = new Set();
  function scanBuffers(buffers) {
    if (!Array.isArray(buffers)) return;
    for (const b of buffers) {
      if (b && b.positions && b.positions.length > 0 && b.materialKey) {
        used.add(String(b.materialKey));
      }
    }
  }
  function scanNodes(nodes) {
    if (!Array.isArray(nodes)) return;
    for (const n of nodes) {
      if (!n) continue;
      scanBuffers(n.buffers);
      scanNodes(n.children);
    }
  }
  scanBuffers(sceneInput.buffers);
  scanNodes(sceneInput.nodes);
  if (Array.isArray(sceneInput.lods)) {
    for (const lod of sceneInput.lods) {
      if (!lod) continue;
      scanBuffers(lod.buffers);
      scanNodes(lod.nodes);
    }
  }
  return used;
}

/**
 * Serializes a scene descriptor into a valid glTF 2.0 `.glb` Uint8Array.
 *
 * `sceneInput`:
 * - `name?: string`
 * - `atlases?: Array<{ key, bucket, width, height, albedoAoPng, matIdPng?, matRg8BaPng?, ao4Png?, coverageEmissivePng?, sidecarTextures? }>`
 * - `pages?: Array<...>` (alias for `atlases`)
 * - `buffers?: Array<{ materialKey, positions, normals, colors?, uvs?, joints?, weights?, indices }>`
 * - `nodes?: Array<{ name, translation?, rotation?, scale?, buffers?, attachedBone?, partId?, skinName?, children?: [...] }>`
 * - `lods?: Array<{ name, lodIndex?, layerTag?, buffers?, nodes?, sockets? }>`
 * - `sockets?: Array<{ socketId, parentBoneId?, position?, rotation?, scale? }>`
 * - `skins?: Array<{ name?, joints: string[], skeleton?: string, inverseBindMatrices?: Float32Array|number[] }>`
 * - `skin?: { name?, joints: string[], skeleton?: string, inverseBindMatrices?: Float32Array|number[] }`
 * - `partToBone?: Record<string, string> | Map<string, string>`
 * - `extras?: Record<string, unknown>`
 *
 * @param {object} sceneInput
 * @returns {Uint8Array}
 */
export function writeGlb(sceneInput) {
  if (!sceneInput || typeof sceneInput !== 'object') {
    throw new TypeError('writeGlb requires a sceneInput object');
  }

  const binChunks = [];
  let binByteOffset = 0;

  const bufferViews = [];
  const accessors = [];
  const materials = [];
  const materialIndexByKey = new Map();
  const images = [];
  const samplers = [];
  const textures = [];
  const meshes = [];
  const gltfNodes = [];
  const skins = [];

  function appendBinary(typedArray, target) {
    const rawBytes = new Uint8Array(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const padBefore = align4(binByteOffset) - binByteOffset;
    if (padBefore > 0) {
      binChunks.push(new Uint8Array(padBefore));
      binByteOffset += padBefore;
    }
    const byteOffset = binByteOffset;
    binChunks.push(rawBytes);
    binByteOffset += rawBytes.byteLength;

    const bvIndex = bufferViews.length;
    const bv = {
      buffer: 0,
      byteOffset,
      byteLength: rawBytes.byteLength,
    };
    if (target !== undefined) bv.target = target;
    bufferViews.push(bv);
    return bvIndex;
  }

  function registerPngTexture(name, pngBytes, samplerIdx) {
    const bv = appendBinary(pngBytes);
    const imgIdx = images.length;
    images.push({
      name,
      bufferView: bv,
      mimeType: 'image/png',
    });
    const texIdx = textures.length;
    textures.push({
      name,
      sampler: samplerIdx,
      source: imgIdx,
    });
    return texIdx;
  }

  // Register multi-page atlas textures & materials (skipping any unreferenced page to prevent dangling images)
  const atlasInput = Array.isArray(sceneInput.atlases) && sceneInput.atlases.length > 0
    ? sceneInput.atlases
    : Array.isArray(sceneInput.pages) && sceneInput.pages.length > 0
      ? sceneInput.pages
      : [];

  if (atlasInput.length > 0) {
    const usedMaterialKeys = collectUsedMaterialKeys(sceneInput);
    const enforcePrune = usedMaterialKeys.size > 0 && sceneInput.pruneUnusedAtlases !== false;

    const activeAtlases = atlasInput.filter((a) => {
      if (!a || !a.key || !a.albedoAoPng) return false;
      if (enforcePrune && !usedMaterialKeys.has(String(a.key))) return false;
      return true;
    });

    if (activeAtlases.length > 0) {
      samplers.push({
        magFilter: GLTF_FILTER_NEAREST,
        minFilter: GLTF_FILTER_NEAREST,
        wrapS: GLTF_WRAP_CLAMP_TO_EDGE,
        wrapT: GLTF_WRAP_CLAMP_TO_EDGE,
      });
      const nearestSamplerIdx = 0;

      for (const atlas of activeAtlases) {
        if (materialIndexByKey.has(atlas.key)) continue;

        const albedoTexIdx = registerPngTexture(
          `${atlas.key}_albedo_ao`,
          atlas.albedoAoPng,
          nearestSamplerIdx
        );

        const matPng = atlas.matRg8BaPng || atlas.matIdPng || null;
        const matIdTexIdx = matPng
          ? registerPngTexture(`${atlas.key}_mat_rg8_ba`, matPng, nearestSamplerIdx)
          : null;

        const ao4TexIdx = atlas.ao4Png
          ? registerPngTexture(`${atlas.key}_ao4`, atlas.ao4Png, nearestSamplerIdx)
          : null;

        const coverageEmissiveTexIdx = atlas.coverageEmissivePng
          ? registerPngTexture(
              `${atlas.key}_coverage_emissive`,
              atlas.coverageEmissivePng,
              nearestSamplerIdx
            )
          : null;

        const matIdx = materials.length;
        materials.push(
          buildAtlasMaterialSpec(atlas, {
            albedoTexIdx,
            matIdTexIdx,
            ao4TexIdx,
            coverageEmissiveTexIdx,
          })
        );
        materialIndexByKey.set(atlas.key, matIdx);
      }
    }
  }

  function getOrCreateMaterial(materialKey) {
    const key = String(materialKey || 'matte_voxel');
    if (materialIndexByKey.has(key)) return materialIndexByKey.get(key);
    const idx = materials.length;
    materials.push(buildMaterialSpec(key));
    materialIndexByKey.set(key, idx);
    return idx;
  }

  function createMeshFromBuffers(meshName, buffers) {
    if (!Array.isArray(buffers) || buffers.length === 0) return -1;
    const primitives = [];

    for (const buf of buffers) {
      if (!buf || !buf.positions || buf.positions.length === 0) continue;
      const positions = buf.positions instanceof Float32Array ? buf.positions : new Float32Array(buf.positions);
      const normals = buf.normals
        ? (buf.normals instanceof Float32Array ? buf.normals : new Float32Array(buf.normals))
        : null;
      const colors = buf.colors
        ? (buf.colors instanceof Float32Array ? buf.colors : new Float32Array(buf.colors))
        : null;
      const uvs = buf.uvs
        ? (buf.uvs instanceof Float32Array ? buf.uvs : new Float32Array(buf.uvs))
        : null;
      const joints = buf.joints
        ? (buf.joints instanceof Uint16Array ? buf.joints : new Uint16Array(buf.joints))
        : null;
      const weights = buf.weights
        ? (buf.weights instanceof Float32Array ? buf.weights : new Float32Array(buf.weights))
        : null;
      const vCount = Math.floor(positions.length / 3);
      if (vCount === 0) continue;

      const posBV = appendBinary(positions, TARGET_ARRAY_BUFFER);
      const { min, max } = computeVec3MinMax(positions);
      const posAcc = accessors.length;
      accessors.push({
        bufferView: posBV,
        componentType: COMPONENT_FLOAT,
        count: vCount,
        type: 'VEC3',
        min,
        max,
      });

      const attributes = { POSITION: posAcc };

      if (normals && normals.length === positions.length) {
        const normBV = appendBinary(normals, TARGET_ARRAY_BUFFER);
        const normAcc = accessors.length;
        accessors.push({
          bufferView: normBV,
          componentType: COMPONENT_FLOAT,
          count: vCount,
          type: 'VEC3',
        });
        attributes.NORMAL = normAcc;
      }

      if (uvs && uvs.length === vCount * 2) {
        const uvBV = appendBinary(uvs, TARGET_ARRAY_BUFFER);
        const uvAcc = accessors.length;
        accessors.push({
          bufferView: uvBV,
          componentType: COMPONENT_FLOAT,
          count: vCount,
          type: 'VEC2',
        });
        attributes.TEXCOORD_0 = uvAcc;
      }

      if (colors && colors.length === positions.length) {
        const colBV = appendBinary(colors, TARGET_ARRAY_BUFFER);
        const colAcc = accessors.length;
        accessors.push({
          bufferView: colBV,
          componentType: COMPONENT_FLOAT,
          count: vCount,
          type: 'VEC3',
        });
        attributes.COLOR_0 = colAcc;
      }

      if (joints && joints.length === vCount * 4) {
        const jBV = appendBinary(joints, TARGET_ARRAY_BUFFER);
        const jAcc = accessors.length;
        accessors.push({
          bufferView: jBV,
          componentType: COMPONENT_UNSIGNED_SHORT,
          count: vCount,
          type: 'VEC4',
        });
        attributes.JOINTS_0 = jAcc;
      }

      if (weights && weights.length === vCount * 4) {
        const wBV = appendBinary(weights, TARGET_ARRAY_BUFFER);
        const wAcc = accessors.length;
        accessors.push({
          bufferView: wBV,
          componentType: COMPONENT_FLOAT,
          count: vCount,
          type: 'VEC4',
        });
        attributes.WEIGHTS_0 = wAcc;
      }

      const prim = {
        attributes,
        material: getOrCreateMaterial(buf.materialKey),
      };

      if (buf.indices && buf.indices.length > 0) {
        const needsU32 = vCount > 65535 || buf.indices instanceof Uint32Array;
        const idxArr = needsU32
          ? (buf.indices instanceof Uint32Array ? buf.indices : new Uint32Array(buf.indices))
          : (buf.indices instanceof Uint16Array ? buf.indices : new Uint16Array(buf.indices));
        const idxBV = appendBinary(idxArr, TARGET_ELEMENT_ARRAY_BUFFER);
        const idxAcc = accessors.length;
        accessors.push({
          bufferView: idxBV,
          componentType: needsU32 ? COMPONENT_UNSIGNED_INT : COMPONENT_UNSIGNED_SHORT,
          count: idxArr.length,
          type: 'SCALAR',
        });
        prim.indices = idxAcc;
      }

      primitives.push(prim);
    }

    if (primitives.length === 0) return -1;
    const meshIndex = meshes.length;
    meshes.push({ name: meshName, primitives });
    return meshIndex;
  }

  const pendingSkinRefs = [];
  const globalNodeNameMap = new Map();
  const meshIndexByKey = new Map();

  function addNodeTree(nodeSpec, localNameMap) {
    const nodeIdx = gltfNodes.length;
    const gltfNode = { name: String(nodeSpec.name || `node_${nodeIdx}`) };
    gltfNodes.push(gltfNode);
    if (localNameMap && !localNameMap.has(gltfNode.name)) {
      localNameMap.set(gltfNode.name, nodeIdx);
    }
    if (!globalNodeNameMap.has(gltfNode.name)) {
      globalNodeNameMap.set(gltfNode.name, nodeIdx);
    }

    const trans = normalizeVec3(nodeSpec.translation ?? nodeSpec.position ?? nodeSpec.pivotLocal);
    if (isNonZeroVec3(trans)) gltfNode.translation = trans;

    const rot = normalizeRotation(nodeSpec.rotation);
    if (isNonIdentityQuat(rot)) gltfNode.rotation = rot;

    const scl = normalizeVec3(nodeSpec.scale);
    if (isNonUnitScale(scl)) gltfNode.scale = scl;

    if (Array.isArray(nodeSpec.buffers) && nodeSpec.buffers.length > 0) {
      const meshKey = typeof nodeSpec.meshKey === 'string' && nodeSpec.meshKey.length > 0
        ? nodeSpec.meshKey
        : null;
      let meshIdx;
      if (meshKey && meshIndexByKey.has(meshKey)) {
        meshIdx = meshIndexByKey.get(meshKey);
      } else {
        meshIdx = createMeshFromBuffers(`${gltfNode.name}_mesh`, nodeSpec.buffers);
        if (meshKey && meshIdx >= 0) {
          meshIndexByKey.set(meshKey, meshIdx);
        }
      }
      if (meshIdx >= 0) gltfNode.mesh = meshIdx;
    }

    if (nodeSpec.skinName || typeof nodeSpec.skinIndex === 'number') {
      pendingSkinRefs.push({
        nodeIdx,
        skinName: nodeSpec.skinName ?? null,
        skinIndex: typeof nodeSpec.skinIndex === 'number' ? nodeSpec.skinIndex : null,
      });
    }

    const nodeExtras = {};
    if (nodeSpec.partId) nodeExtras.partId = String(nodeSpec.partId);
    if (nodeSpec.attachedBone) nodeExtras.attachedBone = String(nodeSpec.attachedBone);
    if (nodeSpec.extras && typeof nodeSpec.extras === 'object') {
      Object.assign(nodeExtras, nodeSpec.extras);
    }
    if (Object.keys(nodeExtras).length > 0) {
      gltfNode.extras = nodeExtras;
    }

    if (Array.isArray(nodeSpec.children) && nodeSpec.children.length > 0) {
      const childIndices = [];
      for (const child of nodeSpec.children) {
        childIndices.push(addNodeTree(child, localNameMap));
      }
      if (childIndices.length > 0) gltfNode.children = childIndices;
    }

    return nodeIdx;
  }

  function attachSockets(sockets, fallbackParentIdx, localNameMap, fallbackRootArray) {
    if (!Array.isArray(sockets) || sockets.length === 0) return;
    for (const sock of sockets) {
      const rawId = String(sock.socketId || sock.name || 'socket');
      const socketName = rawId.startsWith('socket_') ? rawId : `socket_${rawId}`;
      const sockNode = { name: socketName };
      const trans = normalizeVec3(sock.position ?? sock.translation);
      if (isNonZeroVec3(trans)) sockNode.translation = trans;
      const rot = normalizeRotation(sock.rotation);
      if (isNonIdentityQuat(rot)) sockNode.rotation = rot;
      const scl = normalizeVec3(sock.scale);
      if (isNonUnitScale(scl)) sockNode.scale = scl;

      const sockIdx = gltfNodes.length;
      gltfNodes.push(sockNode);
      if (!globalNodeNameMap.has(socketName)) {
        globalNodeNameMap.set(socketName, sockIdx);
      }

      const parentIdx = sock.parentBoneId && localNameMap.has(sock.parentBoneId)
        ? localNameMap.get(sock.parentBoneId)
        : fallbackParentIdx;

      if (parentIdx !== undefined) {
        if (!Array.isArray(gltfNodes[parentIdx].children)) {
          gltfNodes[parentIdx].children = [];
        }
        gltfNodes[parentIdx].children.push(sockIdx);
      } else if (fallbackRootArray) {
        fallbackRootArray.push(sockIdx);
      }
    }
  }

  const rootNodeIndices = [];
  const lodLayersMeta = [];

  if (Array.isArray(sceneInput.lods) && sceneInput.lods.length > 0) {
    const sceneRootIdx = gltfNodes.length;
    const sceneRoot = { name: String(sceneInput.name || 'root'), children: [] };
    gltfNodes.push(sceneRoot);
    rootNodeIndices.push(sceneRootIdx);

    let firstLodNameMap = null;
    let firstLodNodeIdx = sceneRootIdx;

    for (let li = 0; li < sceneInput.lods.length; li += 1) {
      const lod = sceneInput.lods[li];
      const lodNameMap = new Map();
      const lodIndex = Number.isInteger(lod.lodIndex) ? lod.lodIndex : li;
      const lodName = String(lod.name || `LOD${lodIndex}`);
      const layerTag = String(lod.layerTag || lodName);
      const activeByDefault = lodIndex === 0;
      let lodNodeIdx;

      if (Array.isArray(lod.nodes) && lod.nodes.length > 0) {
        lodNodeIdx = gltfNodes.length;
        const lodWrapper = {
          name: lodName,
          children: [],
          extras: { lodIndex, layerTag, activeByDefault },
        };
        gltfNodes.push(lodWrapper);
        for (const n of lod.nodes) {
          lodWrapper.children.push(addNodeTree(n, lodNameMap));
        }
      } else {
        lodNodeIdx = addNodeTree({
          name: lodName,
          buffers: lod.buffers || [],
          extras: { lodIndex, layerTag, activeByDefault },
        }, lodNameMap);
      }

      sceneRoot.children.push(lodNodeIdx);
      lodLayersMeta.push({ lodIndex, name: lodName, layerTag, nodeIndex: lodNodeIdx, activeByDefault });

      if (li === 0) {
        firstLodNameMap = lodNameMap;
        firstLodNodeIdx = lodNodeIdx;
      }
      if (Array.isArray(lod.sockets) && lod.sockets.length > 0) {
        attachSockets(lod.sockets, lodNodeIdx, lodNameMap, null);
      }
    }

    if (Array.isArray(sceneInput.sockets) && sceneInput.sockets.length > 0) {
      attachSockets(sceneInput.sockets, firstLodNodeIdx, firstLodNameMap || new Map(), null);
    }
  } else {
    const nodeIndexByName = new Map();
    if (Array.isArray(sceneInput.nodes) && sceneInput.nodes.length > 0) {
      for (const rootSpec of sceneInput.nodes) {
        rootNodeIndices.push(addNodeTree(rootSpec, nodeIndexByName));
      }
    } else {
      const rootName = String(sceneInput.name || 'root');
      const rootIdx = addNodeTree({
        name: rootName,
        buffers: sceneInput.buffers || [],
      }, nodeIndexByName);
      rootNodeIndices.push(rootIdx);
    }
    attachSockets(sceneInput.sockets, rootNodeIndices[0], nodeIndexByName, rootNodeIndices);
  }

  // Register glTF skins if provided
  const rawSkins = Array.isArray(sceneInput.skins)
    ? sceneInput.skins
    : sceneInput.skin
      ? [sceneInput.skin]
      : [];
  const skinIndexByName = new Map();

  for (let si = 0; si < rawSkins.length; si += 1) {
    const sk = rawSkins[si];
    if (!sk || !Array.isArray(sk.joints) || sk.joints.length === 0) continue;
    const jointIndices = [];
    for (const j of sk.joints) {
      if (typeof j === 'number') {
        if (!Number.isInteger(j) || j < 0 || j >= gltfNodes.length) {
          throw new RangeError(`Skin joint index out of range: ${j}`);
        }
        jointIndices.push(j);
      } else {
        const resolvedIdx = globalNodeNameMap.get(String(j));
        if (resolvedIdx === undefined) {
          throw new Error(`Skin joint "${j}" not found in glTF nodes`);
        }
        jointIndices.push(resolvedIdx);
      }
    }

    const ibmArr = sk.inverseBindMatrices
      ? (sk.inverseBindMatrices instanceof Float32Array
          ? sk.inverseBindMatrices
          : new Float32Array(sk.inverseBindMatrices))
      : buildIdentityMat4Array(jointIndices.length);
    if (ibmArr.length !== jointIndices.length * 16) {
      throw new RangeError(
        `Skin inverseBindMatrices length (${ibmArr.length}) !== joints.length * 16 (${jointIndices.length * 16})`
      );
    }

    const ibmBV = appendBinary(ibmArr);
    const ibmAcc = accessors.length;
    accessors.push({
      bufferView: ibmBV,
      componentType: COMPONENT_FLOAT,
      count: jointIndices.length,
      type: 'MAT4',
    });

    const skinObj = {
      name: String(sk.name || `skin_${si}`),
      joints: jointIndices,
      inverseBindMatrices: ibmAcc,
    };
    if (sk.skeleton !== undefined && sk.skeleton !== null) {
      const skelIdx = typeof sk.skeleton === 'number'
        ? sk.skeleton
        : globalNodeNameMap.get(String(sk.skeleton));
      if (skelIdx === undefined || skelIdx < 0 || skelIdx >= gltfNodes.length) {
        throw new Error(`Skin skeleton node "${sk.skeleton}" not found in glTF nodes`);
      }
      skinObj.skeleton = skelIdx;
    }

    const skinIdx = skins.length;
    skins.push(skinObj);
    skinIndexByName.set(skinObj.name, skinIdx);
  }

  for (const ref of pendingSkinRefs) {
    const resolvedSkinIdx =
      ref.skinIndex !== null
        ? ref.skinIndex
        : ref.skinName !== null
          ? skinIndexByName.get(String(ref.skinName))
          : undefined;
    if (resolvedSkinIdx !== undefined && resolvedSkinIdx >= 0 && resolvedSkinIdx < skins.length) {
      gltfNodes[ref.nodeIdx].skin = resolvedSkinIdx;
    }
  }

  // Normalize explicit rigid partToBone mapping if provided
  let normalizedPartToBone = null;
  if (sceneInput.partToBone instanceof Map) {
    normalizedPartToBone = Object.fromEntries(sceneInput.partToBone.entries());
  } else if (sceneInput.partToBone && typeof sceneInput.partToBone === 'object') {
    normalizedPartToBone = { ...sceneInput.partToBone };
  }

  const binPaddedLen = align4(binByteOffset);
  if (binPaddedLen > binByteOffset) {
    binChunks.push(new Uint8Array(binPaddedLen - binByteOffset));
  }

  const sceneExtras = {};
  if (normalizedPartToBone && Object.keys(normalizedPartToBone).length > 0) {
    sceneExtras.partToBone = normalizedPartToBone;
  }
  if (lodLayersMeta.length > 0) {
    sceneExtras.lodLayers = lodLayersMeta;
  }
  if (sceneInput.extras && typeof sceneInput.extras === 'object') {
    Object.assign(sceneExtras, sceneInput.extras);
  }

  const sceneObj = {
    name: String(sceneInput.name || 'Scene'),
    nodes: rootNodeIndices,
  };
  if (Object.keys(sceneExtras).length > 0) {
    sceneObj.extras = sceneExtras;
  }

  const gltf = {
    asset: {
      version: '2.0',
      generator: 'cinder-crown-neutral-exporter/2.1',
    },
    scene: 0,
    scenes: [sceneObj],
    nodes: gltfNodes,
  };

  if (meshes.length > 0) gltf.meshes = meshes;
  if (materials.length > 0) gltf.materials = materials;
  if (textures.length > 0) gltf.textures = textures;
  if (samplers.length > 0) gltf.samplers = samplers;
  if (images.length > 0) gltf.images = images;
  if (skins.length > 0) gltf.skins = skins;
  if (accessors.length > 0) gltf.accessors = accessors;
  if (bufferViews.length > 0) gltf.bufferViews = bufferViews;
  if (binPaddedLen > 0) {
    gltf.buffers = [{ byteLength: binPaddedLen }];
  }

  const jsonBytesRaw = new TextEncoder().encode(JSON.stringify(gltf));
  const jsonPaddedLen = align4(jsonBytesRaw.byteLength);

  const hasBin = binPaddedLen > 0;
  const totalLen = 12 + 8 + jsonPaddedLen + (hasBin ? 8 + binPaddedLen : 0);

  const out = new Uint8Array(totalLen);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);

  // 12-byte GLB header
  view.setUint32(0, GLB_MAGIC, true);
  view.setUint32(4, GLB_VERSION, true);
  view.setUint32(8, totalLen, true);

  // JSON chunk header + payload (padded with ASCII space 0x20)
  let off = 12;
  view.setUint32(off, jsonPaddedLen, true);
  view.setUint32(off + 4, CHUNK_TYPE_JSON, true);
  off += 8;
  out.set(jsonBytesRaw, off);
  for (let i = jsonBytesRaw.byteLength; i < jsonPaddedLen; i += 1) {
    out[off + i] = 0x20;
  }
  off += jsonPaddedLen;

  // BIN chunk header + payload (padded with 0x00)
  if (hasBin) {
    view.setUint32(off, binPaddedLen, true);
    view.setUint32(off + 4, CHUNK_TYPE_BIN, true);
    off += 8;
    for (const chunk of binChunks) {
      out.set(chunk, off);
      off += chunk.byteLength;
    }
  }

  return out;
}

function toUint8Array(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  throw new TypeError('Expected Uint8Array, Buffer, or ArrayBuffer');
}

function collectMaterialReferencedTextures(mat) {
  const refs = [];
  if (!mat || typeof mat !== 'object') return refs;
  const pbr = mat.pbrMetallicRoughness;
  if (pbr && typeof pbr === 'object') {
    if (typeof pbr.baseColorTexture?.index === 'number') refs.push(pbr.baseColorTexture.index);
    if (typeof pbr.metallicRoughnessTexture?.index === 'number') refs.push(pbr.metallicRoughnessTexture.index);
  }
  if (typeof mat.normalTexture?.index === 'number') refs.push(mat.normalTexture.index);
  if (typeof mat.occlusionTexture?.index === 'number') refs.push(mat.occlusionTexture.index);
  if (typeof mat.emissiveTexture?.index === 'number') refs.push(mat.emissiveTexture.index);
  const ex = mat.extras;
  if (ex && typeof ex === 'object') {
    if (typeof ex.matIdTextureIndex === 'number') refs.push(ex.matIdTextureIndex);
    if (typeof ex.matRg8BaTextureIndex === 'number') refs.push(ex.matRg8BaTextureIndex);
    if (typeof ex.ao4TextureIndex === 'number') refs.push(ex.ao4TextureIndex);
    if (typeof ex.coverageEmissiveTextureIndex === 'number') refs.push(ex.coverageEmissiveTextureIndex);
    if (ex.pageTextures && typeof ex.pageTextures === 'object') {
      for (const val of Object.values(ex.pageTextures)) {
        if (typeof val === 'number') refs.push(val);
      }
    }
  }
  return refs;
}

/**
 * Lightweight binary GLB parser and structural validator (Blueprint 3.3 203A).
 *
 * Verifies:
 *  - GLB header magic ("glTF"), version 2, exact total length, 4-byte alignment
 *  - JSON & BIN chunk offsets, types, lengths, and 4-byte alignment
 *  - bufferView 4-byte alignment and BIN bounds
 *  - accessor bufferView bounds, component alignment, type/componentType validity, POSITION min/max
 *  - mesh primitive attributes, vertex count parity, index bounds against actual BIN data
 *  - material / texture / sampler / image referential integrity, PNG headers,
 *    and ZERO dangling unreferenced images or textures
 *  - node tree bounds & cycle detection, skins, and `partToBone` bone target existence
 *
 * @param {Uint8Array|ArrayBuffer|Buffer} input
 */
export function inspectGlb(input) {
  const errors = [];
  const bytes = toUint8Array(input);

  if (bytes.byteLength < 20) {
    return {
      valid: false,
      errors: [`GLB too small (${bytes.byteLength} bytes)`],
      version: 0,
      byteLength: bytes.byteLength,
      jsonChunkOffset: 12,
      jsonChunkLength: 0,
      binChunkOffset: null,
      binChunkLength: 0,
      gltf: null,
      summary: null,
    };
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0, true);
  const version = view.getUint32(4, true);
  const declaredLen = view.getUint32(8, true);

  if (magic !== GLB_MAGIC) errors.push(`Bad GLB magic: 0x${magic.toString(16)}`);
  if (version !== GLB_VERSION) errors.push(`Unsupported GLB version: ${version}`);
  if (declaredLen !== bytes.byteLength) {
    errors.push(`Declared length ${declaredLen} !== actual ${bytes.byteLength}`);
  }
  if (bytes.byteLength % 4 !== 0) {
    errors.push(`GLB byteLength ${bytes.byteLength} is not 4-byte aligned`);
  }

  const jsonChunkLen = view.getUint32(12, true);
  const jsonChunkType = view.getUint32(16, true);
  if (jsonChunkType !== CHUNK_TYPE_JSON) {
    errors.push(`First chunk type 0x${jsonChunkType.toString(16)} is not JSON`);
  }
  if (jsonChunkLen % 4 !== 0) {
    errors.push(`JSON chunk length ${jsonChunkLen} is not 4-byte aligned`);
  }
  if (20 + jsonChunkLen > bytes.byteLength) {
    errors.push(`JSON chunk extends past EOF (${20 + jsonChunkLen} > ${bytes.byteLength})`);
    return {
      valid: false,
      errors,
      version,
      byteLength: bytes.byteLength,
      jsonChunkOffset: 12,
      jsonChunkLength: jsonChunkLen,
      binChunkOffset: null,
      binChunkLength: 0,
      gltf: null,
      summary: null,
    };
  }

  let gltf = null;
  try {
    const jsonText = new TextDecoder('utf-8').decode(bytes.subarray(20, 20 + jsonChunkLen)).trim();
    gltf = JSON.parse(jsonText);
  } catch (err) {
    errors.push(`Failed to parse GLB JSON chunk: ${err.message}`);
  }

  let binChunkOffset = null;
  let binChunkLen = 0;
  let binDataOffset = null;
  const binOff = 20 + jsonChunkLen;
  if (binOff < bytes.byteLength) {
    binChunkOffset = binOff;
    if (binOff + 8 > bytes.byteLength) {
      errors.push('Truncated BIN chunk header');
    } else {
      binChunkLen = view.getUint32(binOff, true);
      const binChunkType = view.getUint32(binOff + 4, true);
      if (binChunkType !== CHUNK_TYPE_BIN) {
        errors.push(`Second chunk type 0x${binChunkType.toString(16)} is not BIN`);
      }
      if (binChunkLen % 4 !== 0) {
        errors.push(`BIN chunk length ${binChunkLen} is not 4-byte aligned`);
      }
      if (binOff + 8 + binChunkLen !== bytes.byteLength) {
        errors.push(`BIN chunk end ${binOff + 8 + binChunkLen} !== EOF ${bytes.byteLength}`);
      } else {
        binDataOffset = binOff + 8;
      }
    }
  }

  const summary = {
    nodeCount: 0,
    meshCount: 0,
    primitiveCount: 0,
    materialCount: 0,
    textureCount: 0,
    imageCount: 0,
    samplerCount: 0,
    skinCount: 0,
    accessorCount: 0,
    bufferViewCount: 0,
    allSamplersNearestClamp: true,
    unreferencedImages: [],
    unreferencedTextures: [],
    partToBone: null,
    lodLayers: null,
  };

  if (gltf) {
    if (gltf.asset?.version !== '2.0') {
      errors.push(`Unexpected glTF asset.version: ${gltf.asset?.version}`);
    }

    const bufferViews = Array.isArray(gltf.bufferViews) ? gltf.bufferViews : [];
    const accessors = Array.isArray(gltf.accessors) ? gltf.accessors : [];
    const meshes = Array.isArray(gltf.meshes) ? gltf.meshes : [];
    const materials = Array.isArray(gltf.materials) ? gltf.materials : [];
    const textures = Array.isArray(gltf.textures) ? gltf.textures : [];
    const images = Array.isArray(gltf.images) ? gltf.images : [];
    const samplers = Array.isArray(gltf.samplers) ? gltf.samplers : [];
    const nodes = Array.isArray(gltf.nodes) ? gltf.nodes : [];
    const skins = Array.isArray(gltf.skins) ? gltf.skins : [];

    summary.nodeCount = nodes.length;
    summary.meshCount = meshes.length;
    summary.materialCount = materials.length;
    summary.textureCount = textures.length;
    summary.imageCount = images.length;
    summary.samplerCount = samplers.length;
    summary.skinCount = skins.length;
    summary.accessorCount = accessors.length;
    summary.bufferViewCount = bufferViews.length;

    if (Array.isArray(gltf.buffers) && gltf.buffers.length > 0) {
      if ((gltf.buffers[0]?.byteLength ?? 0) > binChunkLen) {
        errors.push(`buffers[0].byteLength (${gltf.buffers[0].byteLength}) > BIN chunk (${binChunkLen})`);
      }
    }

    // 1. Validate bufferViews
    for (let i = 0; i < bufferViews.length; i += 1) {
      const bv = bufferViews[i];
      const bvOff = bv.byteOffset ?? 0;
      const bvLen = bv.byteLength ?? 0;
      if (bv.buffer !== 0) {
        errors.push(`bufferViews[${i}].buffer must be 0 in GLB, got ${bv.buffer}`);
      }
      if (bvOff % 4 !== 0) {
        errors.push(`bufferViews[${i}].byteOffset (${bvOff}) is not 4-byte aligned`);
      }
      if (bvOff < 0 || bvLen < 0 || bvOff + bvLen > binChunkLen) {
        errors.push(`bufferViews[${i}] (${bvOff}+${bvLen}) exceeds BIN chunk length (${binChunkLen})`);
      }
    }

    // 2. Validate accessors
    for (let i = 0; i < accessors.length; i += 1) {
      const acc = accessors[i];
      const compBytes = COMPONENT_BYTE_SIZES[acc.componentType];
      const numComps = ACCESSOR_TYPE_COMPONENTS[acc.type];
      if (!compBytes) {
        errors.push(`accessors[${i}] has invalid componentType ${acc.componentType}`);
        continue;
      }
      if (!numComps) {
        errors.push(`accessors[${i}] has invalid type "${acc.type}"`);
        continue;
      }
      if (!Number.isInteger(acc.count) || acc.count <= 0) {
        errors.push(`accessors[${i}] must have positive integer count, got ${acc.count}`);
        continue;
      }
      const bv = bufferViews[acc.bufferView];
      if (!bv) {
        errors.push(`accessors[${i}] references missing bufferView ${acc.bufferView}`);
        continue;
      }
      const accOff = acc.byteOffset ?? 0;
      if (accOff % compBytes !== 0) {
        errors.push(`accessors[${i}].byteOffset (${accOff}) is not aligned to ${compBytes} bytes`);
      }
      const elemSize = compBytes * numComps;
      const stride = bv.byteStride ?? elemSize;
      const neededBytes = accOff + (acc.count > 0 ? (acc.count - 1) * stride + elemSize : 0);
      if (neededBytes > (bv.byteLength ?? 0)) {
        errors.push(`accessors[${i}] requires ${neededBytes} bytes but bufferView[${acc.bufferView}] has ${bv.byteLength}`);
      }
    }

    // 3. Validate meshes & primitives (including actual index range checks)
    for (let mi = 0; mi < meshes.length; mi += 1) {
      const mesh = meshes[mi];
      if (!Array.isArray(mesh.primitives) || mesh.primitives.length === 0) {
        errors.push(`meshes[${mi}] has no primitives`);
        continue;
      }
      for (let pi = 0; pi < mesh.primitives.length; pi += 1) {
        summary.primitiveCount += 1;
        const prim = mesh.primitives[pi];
        const attrs = prim.attributes || {};
        if (attrs.POSITION === undefined) {
          errors.push(`meshes[${mi}].primitives[${pi}] missing POSITION attribute`);
          continue;
        }
        const posAcc = accessors[attrs.POSITION];
        if (!posAcc) {
          errors.push(`meshes[${mi}].primitives[${pi}] POSITION accessor ${attrs.POSITION} out of range`);
          continue;
        }
        if (posAcc.type !== 'VEC3' || posAcc.componentType !== COMPONENT_FLOAT) {
          errors.push(`meshes[${mi}].primitives[${pi}] POSITION must be FLOAT VEC3`);
        }
        if (!Array.isArray(posAcc.min) || posAcc.min.length !== 3 || !Array.isArray(posAcc.max) || posAcc.max.length !== 3) {
          errors.push(`meshes[${mi}].primitives[${pi}] POSITION accessor must include 3-element min/max`);
        }
        const vCount = posAcc.count;

        for (const [attrName, accIdx] of Object.entries(attrs)) {
          const acc = accessors[accIdx];
          if (!acc) {
            errors.push(`meshes[${mi}].primitives[${pi}] attribute ${attrName} references missing accessor ${accIdx}`);
          } else if (acc.count !== vCount) {
            errors.push(`meshes[${mi}].primitives[${pi}] attribute ${attrName} count ${acc.count} !== POSITION count ${vCount}`);
          }
        }

        if (prim.material !== undefined) {
          if (!Number.isInteger(prim.material) || prim.material < 0 || prim.material >= materials.length) {
            errors.push(`meshes[${mi}].primitives[${pi}] material ${prim.material} out of range`);
          }
        }

        if (prim.indices !== undefined) {
          const idxAcc = accessors[prim.indices];
          if (!idxAcc) {
            errors.push(`meshes[${mi}].primitives[${pi}] indices accessor ${prim.indices} out of range`);
          } else if (
            idxAcc.type !== 'SCALAR' ||
            (idxAcc.componentType !== COMPONENT_UNSIGNED_BYTE &&
              idxAcc.componentType !== COMPONENT_UNSIGNED_SHORT &&
              idxAcc.componentType !== COMPONENT_UNSIGNED_INT)
          ) {
            errors.push(`meshes[${mi}].primitives[${pi}] indices accessor must be unsigned integer SCALAR`);
          } else if (binDataOffset !== null && bufferViews[idxAcc.bufferView]) {
            const bv = bufferViews[idxAcc.bufferView];
            const start = binDataOffset + (bv.byteOffset ?? 0) + (idxAcc.byteOffset ?? 0);
            const cSize = COMPONENT_BYTE_SIZES[idxAcc.componentType];
            if (start + idxAcc.count * cSize <= bytes.byteLength) {
              for (let k = 0; k < idxAcc.count; k += 1) {
                let idxVal = 0;
                if (idxAcc.componentType === COMPONENT_UNSIGNED_BYTE) {
                  idxVal = view.getUint8(start + k);
                } else if (idxAcc.componentType === COMPONENT_UNSIGNED_SHORT) {
                  idxVal = view.getUint16(start + k * 2, true);
                } else {
                  idxVal = view.getUint32(start + k * 4, true);
                }
                if (idxVal >= vCount) {
                  errors.push(`meshes[${mi}].primitives[${pi}] index[${k}]=${idxVal} >= vertexCount ${vCount}`);
                  break;
                }
              }
            }
          }
        }
      }
    }

    // 4. Validate samplers
    for (let si = 0; si < samplers.length; si += 1) {
      const s = samplers[si];
      if (
        s.magFilter !== GLTF_FILTER_NEAREST ||
        s.minFilter !== GLTF_FILTER_NEAREST ||
        s.wrapS !== GLTF_WRAP_CLAMP_TO_EDGE ||
        s.wrapT !== GLTF_WRAP_CLAMP_TO_EDGE
      ) {
        summary.allSamplersNearestClamp = false;
      }
    }

    // 5. Validate images, textures, and material references (ZERO dangling images/textures)
    for (let i = 0; i < images.length; i += 1) {
      const img = images[i];
      if (img.bufferView !== undefined) {
        const bv = bufferViews[img.bufferView];
        if (!bv) {
          errors.push(`images[${i}] references missing bufferView ${img.bufferView}`);
        } else {
          if (bv.target !== undefined) {
            errors.push(`images[${i}] bufferView must not define target`);
          }
          if (img.mimeType === 'image/png' && binDataOffset !== null) {
            const imgOff = binDataOffset + (bv.byteOffset ?? 0);
            if (imgOff + 8 <= bytes.byteLength) {
              for (let b = 0; b < 8; b += 1) {
                if (bytes[imgOff + b] !== PNG_SIG[b]) {
                  errors.push(`images[${i}] bufferView does not start with valid PNG signature`);
                  break;
                }
              }
            }
          }
        }
      } else if (!img.uri) {
        errors.push(`images[${i}] must specify either bufferView or uri`);
      }
    }

    const referencedImages = new Set();
    for (let ti = 0; ti < textures.length; ti += 1) {
      const tex = textures[ti];
      if (!Number.isInteger(tex.source) || tex.source < 0 || tex.source >= images.length) {
        errors.push(`textures[${ti}].source ${tex.source} out of range`);
      } else {
        referencedImages.add(tex.source);
      }
      if (tex.sampler !== undefined) {
        if (!Number.isInteger(tex.sampler) || tex.sampler < 0 || tex.sampler >= samplers.length) {
          errors.push(`textures[${ti}].sampler ${tex.sampler} out of range`);
        }
      }
    }

    const referencedTextures = new Set();
    for (let mi = 0; mi < materials.length; mi += 1) {
      const texRefs = collectMaterialReferencedTextures(materials[mi]);
      for (const texIdx of texRefs) {
        if (!Number.isInteger(texIdx) || texIdx < 0 || texIdx >= textures.length) {
          errors.push(`materials[${mi}] references out-of-range texture ${texIdx}`);
        } else {
          referencedTextures.add(texIdx);
        }
      }
    }

    for (let i = 0; i < images.length; i += 1) {
      if (!referencedImages.has(i)) {
        summary.unreferencedImages.push(i);
        errors.push(`Dangling unreferenced images[${i}] (${images[i].name || 'unnamed'})`);
      }
    }
    for (let ti = 0; ti < textures.length; ti += 1) {
      if (!referencedTextures.has(ti)) {
        summary.unreferencedTextures.push(ti);
        errors.push(`Dangling unreferenced textures[${ti}] (${textures[ti].name || 'unnamed'})`);
      }
    }

    // 6. Validate nodes, scene roots, cycle detection
    const nodeNames = new Set();
    for (let ni = 0; ni < nodes.length; ni += 1) {
      const n = nodes[ni];
      if (n.name) nodeNames.add(n.name);
      if (n.mesh !== undefined && (n.mesh < 0 || n.mesh >= meshes.length)) {
        errors.push(`nodes[${ni}].mesh ${n.mesh} out of range`);
      }
      if (n.skin !== undefined && (n.skin < 0 || n.skin >= skins.length)) {
        errors.push(`nodes[${ni}].skin ${n.skin} out of range`);
      }
      if (Array.isArray(n.children)) {
        for (const cIdx of n.children) {
          if (!Number.isInteger(cIdx) || cIdx < 0 || cIdx >= nodes.length) {
            errors.push(`nodes[${ni}] references out-of-range child ${cIdx}`);
          }
        }
      }
    }

    // Cycle check via DFS
    const color = new Uint8Array(nodes.length);
    const dfs = (idx) => {
      color[idx] = 1;
      const children = nodes[idx]?.children;
      if (Array.isArray(children)) {
        for (const c of children) {
          if (c < 0 || c >= nodes.length) continue;
          if (color[c] === 1) {
            errors.push(`Cycle detected in node hierarchy at nodes[${c}]`);
            return;
          }
          if (color[c] === 0) dfs(c);
        }
      }
      color[idx] = 2;
    };
    for (let ni = 0; ni < nodes.length; ni += 1) {
      if (color[ni] === 0) dfs(ni);
    }

    // 7. Validate skins
    for (let si = 0; si < skins.length; si += 1) {
      const sk = skins[si];
      if (!Array.isArray(sk.joints) || sk.joints.length === 0) {
        errors.push(`skins[${si}] must have non-empty joints array`);
        continue;
      }
      for (const jIdx of sk.joints) {
        if (!Number.isInteger(jIdx) || jIdx < 0 || jIdx >= nodes.length) {
          errors.push(`skins[${si}] joint ${jIdx} out of range`);
        }
      }
      if (sk.skeleton !== undefined && (sk.skeleton < 0 || sk.skeleton >= nodes.length)) {
        errors.push(`skins[${si}].skeleton ${sk.skeleton} out of range`);
      }
      if (sk.inverseBindMatrices !== undefined) {
        const ibmAcc = accessors[sk.inverseBindMatrices];
        if (!ibmAcc) {
          errors.push(`skins[${si}].inverseBindMatrices accessor ${sk.inverseBindMatrices} out of range`);
        } else if (ibmAcc.type !== 'MAT4' || ibmAcc.componentType !== COMPONENT_FLOAT || ibmAcc.count !== sk.joints.length) {
          errors.push(`skins[${si}].inverseBindMatrices must be MAT4 FLOAT with count=${sk.joints.length}`);
        }
      }
    }

    // 8. Validate scene extras: partToBone and lodLayers
    const scene0 = Array.isArray(gltf.scenes) ? gltf.scenes[gltf.scene ?? 0] : null;
    if (scene0 && Array.isArray(scene0.nodes)) {
      for (const rn of scene0.nodes) {
        if (!Number.isInteger(rn) || rn < 0 || rn >= nodes.length) {
          errors.push(`scenes[0].nodes references out-of-range node ${rn}`);
        }
      }
    }
    if (scene0?.extras?.partToBone && typeof scene0.extras.partToBone === 'object') {
      summary.partToBone = { ...scene0.extras.partToBone };
      for (const [partId, boneName] of Object.entries(scene0.extras.partToBone)) {
        if (!nodeNames.has(String(boneName))) {
          errors.push(`partToBone["${partId}"] references missing bone node "${boneName}"`);
        }
      }
    }
    if (Array.isArray(scene0?.extras?.lodLayers)) {
      summary.lodLayers = scene0.extras.lodLayers.map((l) => ({ ...l }));
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    version,
    byteLength: bytes.byteLength,
    jsonChunkOffset: 12,
    jsonChunkLength: jsonChunkLen,
    binChunkOffset,
    binChunkLength: binChunkLen,
    gltf,
    summary,
  };
}

/**
 * Validates the binary header, chunk alignment, and embedded JSON structure of a `.glb` buffer.
 * Preserved for backward compatibility; delegates to `inspectGlb`.
 *
 * @param {Uint8Array|ArrayBuffer|Buffer} input
 */
export function validateGlbHeader(input) {
  const res = inspectGlb(input);
  return {
    valid: res.valid,
    errors: res.errors,
    version: res.version,
    byteLength: res.byteLength,
    jsonChunkLength: res.jsonChunkLength,
    binChunkLength: res.binChunkLength,
    gltf: res.gltf,
  };
}
