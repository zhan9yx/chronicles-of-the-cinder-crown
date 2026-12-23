import fs from 'node:fs';
import path from 'node:path';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { decodePngBufferToRgba } from '../../art/atlas/software-ortho-baker.mjs';

const COMPONENTS = {
  5120: [1, 'getInt8', 127],
  5121: [1, 'getUint8', 255],
  5122: [2, 'getInt16', 32767],
  5123: [2, 'getUint16', 65535],
  5125: [4, 'getUint32', 4294967295],
  5126: [4, 'getFloat32', 1],
};
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

function readGlb(file) {
  const data = fs.readFileSync(file);
  if (data.length < 28 || data.toString('ascii', 0, 4) !== 'glTF' || data.readUInt32LE(4) !== 2) {
    throw new Error(`Expected binary glTF 2.0 at ${file}`);
  }
  const jsonLength = data.readUInt32LE(12);
  const jsonEnd = 20 + jsonLength;
  if (data.toString('ascii', 16, 20) !== 'JSON' || data.toString('ascii', jsonEnd + 4, jsonEnd + 8) !== 'BIN\0') {
    throw new Error(`Missing JSON or BIN chunk in ${file}`);
  }
  const json = JSON.parse(data.toString('utf8', 20, jsonEnd));
  const binary = data.subarray(jsonEnd + 8, jsonEnd + 8 + data.readUInt32LE(jsonEnd));
  return { json, binary };
}

function parseAccessor(json, binary, index) {
  if (index === undefined) return null;
  const accessor = json.accessors[index];
  const width = WIDTH[accessor.type];
  const [bytes, getter, max] = COMPONENTS[accessor.componentType] ?? [];
  if (!width || !bytes || accessor.sparse) throw new Error(`Unsupported glTF accessor ${index}`);
  const view = json.bufferViews[accessor.bufferView];
  if (view.buffer !== 0 || view.extensions?.EXT_meshopt_compression) throw new Error(`Unsupported glTF buffer view ${accessor.bufferView}`);
  const offset = binary.byteOffset + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const stride = view.byteStride ?? bytes * width;
  const length = accessor.count * width;
  if (stride === bytes * width && offset % bytes === 0 && !accessor.normalized) {
    if (accessor.componentType === 5126) return new Float32Array(binary.buffer, offset, length);
    if (accessor.componentType === 5125) return new Uint32Array(binary.buffer, offset, length);
    if (accessor.componentType === 5123) return new Uint16Array(binary.buffer, offset, length);
  }
  const source = new DataView(binary.buffer, offset, (accessor.count - 1) * stride + bytes * width);
  const result = width === 1 && !accessor.normalized ? new Uint32Array(length) : new Float32Array(length);
  for (let i = 0; i < accessor.count; i += 1) {
    for (let j = 0; j < width; j += 1) {
      const value = source[getter](i * stride + j * bytes, true);
      result[i * width + j] = accessor.normalized ? Math.max(-1, value / max) : value;
    }
  }
  return result;
}

function nodeMatrix(node) {
  const matrix = new Matrix4();
  if (node.matrix) return matrix.fromArray(node.matrix);
  return matrix.compose(
    new Vector3().fromArray(node.translation ?? [0, 0, 0]),
    new Quaternion().fromArray(node.rotation ?? [0, 0, 0, 1]),
    new Vector3().fromArray(node.scale ?? [1, 1, 1]),
  );
}

function lodChildren(json, children, preferredLod) {
  const lods = children.filter((index) => /^LOD[012]$/i.test(json.nodes[index].name ?? ''));
  if (lods.length < 2) return children;
  const preference = [`LOD${preferredLod}`, 'LOD1', 'LOD0'];
  const selected = preference.map((name) => lods.find((index) => json.nodes[index].name.toUpperCase() === name))
    .find((index) => index !== undefined) ?? lods[0];
  return children.filter((index) => index === selected || !lods.includes(index));
}

function embeddedTexture(json, binary, index, decodedTextures) {
  if (index === undefined) return null;
  if (!decodedTextures.has(index)) {
    const texture = json.textures[index];
    const image = json.images[texture.source];
    if (image?.mimeType !== 'image/png') throw new Error(`GLB texture ${index} is missing an embedded PNG`);
    const view = json.bufferViews[image.bufferView];
    const start = view.byteOffset ?? 0;
    const decoded = decodePngBufferToRgba(binary.subarray(start, start + view.byteLength));
    decodedTextures.set(index, { ...decoded, sampler: json.samplers?.[texture.sampler] ?? {} });
  }
  return decodedTextures.get(index);
}

export function linearToSrgb(v) {
  return v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
}

function prepareMaterial(json, binary, primitive, decoded, decodedTextures) {
  const material = json.materials?.[primitive.material] ?? {};
  const pbr = material.pbrMetallicRoughness ?? {};
  const base = pbr.baseColorFactor ?? [1, 1, 1, 1];
  const baseInfo = pbr.baseColorTexture;
  const atlas = material.extras?.pageTextures;
  const emissionTextureIndex = atlas?.coverage_emissive ?? material.extras?.coverageEmissiveTextureIndex;
  return {
    color: base.slice(0, 3).map(linearToSrgb),
    texture: embeddedTexture(json, binary, baseInfo?.index, decodedTextures),
    emissionTexture: embeddedTexture(json, binary, emissionTextureIndex, decodedTextures),
    emission: Math.max(...(material.emissiveFactor ?? [0, 0, 0])) * (material.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1),
    vertexColors: decoded(primitive.attributes.COLOR_0),
    uv: decoded(primitive.attributes[`TEXCOORD_${baseInfo?.texCoord ?? 0}`]),
    alphaMode: material.alphaMode,
    alpha: base[3],
    alphaCutoff: material.alphaCutoff ?? 0.5,
    albedoAo: atlas?.albedo_ao !== undefined,
    textureTransform: baseInfo?.extensions?.KHR_texture_transform,
  };
}

export function loadRound4Glb(file, lod, { exactLod = true } = {}) {
  const { json, binary } = readGlb(file);
  const decodedAccessors = new Map();
  const decodedTextures = new Map();
  const result = [];
  const decoded = (id) => {
    if (!decodedAccessors.has(id)) decodedAccessors.set(id, parseAccessor(json, binary, id));
    return decodedAccessors.get(id);
  };
  const walk = (index, parent) => {
    const node = json.nodes[index];
    const world = parent.clone().multiply(nodeMatrix(node));
    for (const primitive of json.meshes?.[node.mesh]?.primitives ?? []) {
      if (primitive.mode !== undefined && primitive.mode !== 4) throw new Error(`Non-triangle primitive in ${file}`);
      if (primitive.extensions?.KHR_draco_mesh_compression) throw new Error(`Draco primitive in ${file}`);
      result.push({
        matrix: world,
        positions: decoded(primitive.attributes.POSITION),
        normals: decoded(primitive.attributes.NORMAL),
        indices: decoded(primitive.indices),
        material: prepareMaterial(json, binary, primitive, decoded, decodedTextures),
        nodeName: node.name ?? '',
      });
    }
    const children = node.children ?? [];
    for (const child of (exactLod ? lodChildren(json, children, lod) : children)) walk(child, world);
  };
  const scenes = json.scenes[json.scene ?? 0].nodes;
  for (const root of lodChildren(json, scenes, lod)) walk(root, new Matrix4());
  if (!result.length) throw new Error(`No drawables in ${file}`);
  return result;
}

export function resolveRound4Glb(record, repoRoot) {
  const declared = record.glb_abs_path ?? record.glb_path ?? record.glb_rel_path;
  if (!declared) throw new Error(`Missing GLB provenance for ${record.asset_id ?? record.node_path}`);
  if (path.isAbsolute(declared) && fs.existsSync(declared)) return declared;
  const projectRelative = declared.startsWith('res://') ? `godot/${declared.slice(6)}` : declared;
  const known = [path.resolve(repoRoot, projectRelative), ...['catalog', 'm1_samples'].map((dir) => path.join(repoRoot, 'godot', 'assets', dir, path.basename(declared)))];
  const found = known.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new Error(`Referenced GLB is missing: ${declared}`);
  return found;
}
