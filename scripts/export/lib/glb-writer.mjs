/**
 * Zero-dependency glTF 2.0 binary (.glb) writer and header validator.
 * Supports multi-material baked-AO voxel primitives (POSITION, NORMAL, COLOR_0, indices),
 * rigid segmented bone hierarchies, and socket_* empty nodes.
 */

const GLB_MAGIC = 0x46546c67; // "glTF"
const GLB_VERSION = 2;
const CHUNK_TYPE_JSON = 0x4e4f534a; // "JSON"
const CHUNK_TYPE_BIN = 0x004e4942; // "BIN\0"

const COMPONENT_UNSIGNED_SHORT = 5123;
const COMPONENT_UNSIGNED_INT = 5125;
const COMPONENT_FLOAT = 5126;

const TARGET_ARRAY_BUFFER = 34962;
const TARGET_ELEMENT_ARRAY_BUFFER = 34963;

function align4(n) {
  return (n + 3) & ~3;
}

function buildMaterialSpec(materialKey) {
  const key = String(materialKey || 'matte_voxel').toLowerCase();
  if (key.includes('emissive') || key.includes('lamp') || key.includes('glow') || key.includes('lantern')) {
    return {
      name: materialKey,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 1],
        metallicFactor: 0.0,
        roughnessFactor: 0.45,
      },
      emissiveFactor: [0.85, 0.72, 0.45],
      doubleSided: false,
    };
  }
  if (key.includes('metal') || key.includes('brass') || key.includes('iron') || key.includes('steel') || key.includes('copper')) {
    return {
      name: materialKey,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 1],
        metallicFactor: 0.82,
        roughnessFactor: 0.36,
      },
      doubleSided: false,
    };
  }
  if (key.includes('glass') || key.includes('crystal') || key.includes('ice')) {
    return {
      name: materialKey,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 0.72],
        metallicFactor: 0.05,
        roughnessFactor: 0.14,
      },
      alphaMode: 'BLEND',
      doubleSided: true,
    };
  }
  if (key.includes('glaze') || key.includes('silk')) {
    return {
      name: materialKey,
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 1],
        metallicFactor: 0.05,
        roughnessFactor: 0.42,
      },
      doubleSided: false,
    };
  }
  return {
    name: materialKey || 'matte_voxel',
    pbrMetallicRoughness: {
      baseColorFactor: [1, 1, 1, 1],
      metallicFactor: 0.0,
      roughnessFactor: 0.88,
    },
    doubleSided: false,
  };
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

/**
 * Serializes a scene descriptor into a valid glTF 2.0 `.glb` Uint8Array.
 *
 * `sceneInput`:
 * - `name?: string`
 * - `buffers?: Array<{ materialKey, positions, normals, colors, indices }>` (for static assets)
 * - `nodes?: Array<{ name, translation?, rotation?, scale?, buffers?, children?: [...] }>` (for rigged trees)
 * - `sockets?: Array<{ socketId, parentBoneId?, position?, rotation?, scale? }>`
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
  const meshes = [];
  const gltfNodes = [];
  const nodeIndexByName = new Map();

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
      const normals = buf.normals instanceof Float32Array ? buf.normals : new Float32Array(buf.normals);
      const colors = buf.colors instanceof Float32Array ? buf.colors : new Float32Array(buf.colors);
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

      if (normals.length === positions.length) {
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

      if (colors.length === positions.length) {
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

  function addNodeTree(nodeSpec) {
    const nodeIdx = gltfNodes.length;
    const gltfNode = { name: String(nodeSpec.name || `node_${nodeIdx}`) };
    gltfNodes.push(gltfNode);
    if (!nodeIndexByName.has(gltfNode.name)) {
      nodeIndexByName.set(gltfNode.name, nodeIdx);
    }

    const trans = normalizeVec3(nodeSpec.translation ?? nodeSpec.position ?? nodeSpec.pivotLocal);
    if (isNonZeroVec3(trans)) gltfNode.translation = trans;

    const rot = normalizeRotation(nodeSpec.rotation);
    if (isNonIdentityQuat(rot)) gltfNode.rotation = rot;

    const scl = normalizeVec3(nodeSpec.scale);
    if (isNonUnitScale(scl)) gltfNode.scale = scl;

    if (Array.isArray(nodeSpec.buffers) && nodeSpec.buffers.length > 0) {
      const meshIdx = createMeshFromBuffers(`${gltfNode.name}_mesh`, nodeSpec.buffers);
      if (meshIdx >= 0) gltfNode.mesh = meshIdx;
    }

    if (Array.isArray(nodeSpec.children) && nodeSpec.children.length > 0) {
      const childIndices = [];
      for (const child of nodeSpec.children) {
        childIndices.push(addNodeTree(child));
      }
      if (childIndices.length > 0) gltfNode.children = childIndices;
    }

    return nodeIdx;
  }

  const rootNodeIndices = [];

  if (Array.isArray(sceneInput.nodes) && sceneInput.nodes.length > 0) {
    for (const rootSpec of sceneInput.nodes) {
      rootNodeIndices.push(addNodeTree(rootSpec));
    }
  } else {
    const rootName = String(sceneInput.name || 'root');
    const rootIdx = addNodeTree({
      name: rootName,
      buffers: sceneInput.buffers || [],
    });
    rootNodeIndices.push(rootIdx);
  }

  // Attach socket_* empty nodes
  if (Array.isArray(sceneInput.sockets) && sceneInput.sockets.length > 0) {
    for (const sock of sceneInput.sockets) {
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

      const parentIdx = sock.parentBoneId && nodeIndexByName.has(sock.parentBoneId)
        ? nodeIndexByName.get(sock.parentBoneId)
        : rootNodeIndices[0];

      if (parentIdx !== undefined) {
        if (!Array.isArray(gltfNodes[parentIdx].children)) {
          gltfNodes[parentIdx].children = [];
        }
        gltfNodes[parentIdx].children.push(sockIdx);
      } else {
        rootNodeIndices.push(sockIdx);
      }
    }
  }

  const binPaddedLen = align4(binByteOffset);
  if (binPaddedLen > binByteOffset) {
    binChunks.push(new Uint8Array(binPaddedLen - binByteOffset));
  }

  const gltf = {
    asset: {
      version: '2.0',
      generator: 'cinder-crown-neutral-exporter/1.0',
    },
    scene: 0,
    scenes: [
      {
        name: String(sceneInput.name || 'Scene'),
        nodes: rootNodeIndices,
      },
    ],
    nodes: gltfNodes,
  };

  if (meshes.length > 0) gltf.meshes = meshes;
  if (materials.length > 0) gltf.materials = materials;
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

/**
 * Validates the binary header, chunk alignment, and embedded JSON structure of a `.glb` buffer.
 *
 * @param {Uint8Array|ArrayBuffer|Buffer} input
 */
export function validateGlbHeader(input) {
  const errors = [];
  const bytes = input instanceof Uint8Array
    ? input
    : input instanceof ArrayBuffer
      ? new Uint8Array(input)
      : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);

  if (bytes.byteLength < 20) {
    return { valid: false, errors: [`GLB too small (${bytes.byteLength} bytes)`] };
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
    return { valid: false, errors };
  }

  let gltf = null;
  try {
    const jsonText = new TextDecoder('utf-8').decode(bytes.subarray(20, 20 + jsonChunkLen)).trim();
    gltf = JSON.parse(jsonText);
  } catch (err) {
    errors.push(`Failed to parse GLB JSON chunk: ${err.message}`);
  }

  let binChunkLen = 0;
  const binOff = 20 + jsonChunkLen;
  if (binOff < bytes.byteLength) {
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
      }
    }
  }

  if (gltf && gltf.asset?.version !== '2.0') {
    errors.push(`Unexpected glTF asset.version: ${gltf.asset?.version}`);
  }

  return {
    valid: errors.length === 0,
    errors,
    version,
    byteLength: bytes.byteLength,
    jsonChunkLength: jsonChunkLen,
    binChunkLength: binChunkLen,
    gltf,
  };
}
