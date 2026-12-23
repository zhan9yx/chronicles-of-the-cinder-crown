import {
  Bone, Box3, BufferGeometry, Color, Float32BufferAttribute, Group, Mesh,
  MeshStandardMaterial, Skeleton, SkinnedMesh, Sphere, Uint16BufferAttribute,
} from 'three';
import { heroDrapeOffset } from './HeroCollision.js';

const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];
const key = p => p.join(',');

// A surface hidden by the adjoining bone at rest can open when the elbow bends.
// Only discard faces inside a segment with identical rigid and drape motion.
function appendSegment({ positions, colors, normals, indices }, cells, size) {
  const at = v => [v.x, v.y + (v.dy ?? 0), v.z];
  const occupied = new Set(cells.map(v => key(at(v))));
  // This map never crosses a bone, garment or cloth boundary. Coplanar
  // corners can share a vertex only with the same normal and exact tint.
  const shared = cells[0].garmentId ? new Map() : null;
  const quad = [];
  const tint = new Color();
  for (const cell of cells) {
    const p = at(cell);
    for (let axis = 0; axis < 3; axis++) {
      const u = (axis + 1) % 3, v = (axis + 2) % 3;
      for (const sign of [-1, 1]) {
        const neighbor = p.slice();
        neighbor[axis] += sign;
        if (occupied.has(key(neighbor))) continue;
        quad.length = 0;
        const normal = [0, 0, 0];
        normal[axis] = sign;
        tint.setHex(cell.color);
        for (const [a, b] of CORNERS) {
          const corner = p.slice();
          if (sign > 0) corner[axis]++;
          corner[u] += a;
          corner[v] += b;
          const token = shared && key(corner) + '/' + axis + '/' + sign + '/' + cell.color;
          const existing = shared?.get(token);
          if (existing !== undefined) {
            quad.push(existing);
            continue;
          }
          const index = positions.length / 3;
          shared?.set(token, index);
          quad.push(index);
          positions.push(corner[0] * size, corner[1] * size, corner[2] * size);
          normals.push(...normal);
          colors.push(tint.r, tint.g, tint.b);
        }
        const [a, b, c, d] = quad;
        if (sign > 0) indices.push(a, b, c, a, c, d);
        else indices.push(a, c, b, a, d, c);
      }
    }
  }
}

function batchMesh(segments, size, material) {
  const data = { positions: [], colors: [], normals: [], indices: [] };
  const ends = [];
  for (const cells of segments.values()) {
    appendSegment(data, cells, size);
    ends.push(data.positions.length / 3);
  }
  const geometry = new BufferGeometry();
  const position = new Float32BufferAttribute(data.positions, 3);
  geometry.setAttribute('position', position);
  geometry.setAttribute('normal', new Float32BufferAttribute(data.normals, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(data.colors, 3));
  geometry.setIndex(data.indices);
  if (segments.size === 1) return new Mesh(geometry, material);

  // The pose matrices already include the inverse bind. Use independent
  // identity-bind bones under this mesh, one unit weight per vertex.
  const skinIndex = new Uint16BufferAttribute(position.count * 4, 4);
  const skinWeight = new Float32BufferAttribute(position.count * 4, 4);
  const bones = Array.from(segments.keys(), (name, i) => {
    const start = ends[i - 1] ?? 0;
    for (let j = start; j < ends[i]; j++) {
      skinIndex.setX(j, i);
      skinWeight.setX(j, 1);
    }
    const bone = new Bone();
    bone.name = name;
    bone.matrixAutoUpdate = false;
    bone.userData.bindBounds = new Box3().setFromArray(position.array.subarray(start * 3, ends[i] * 3));
    return bone;
  });
  geometry.setAttribute('skinIndex', skinIndex);
  geometry.setAttribute('skinWeight', skinWeight);
  const mesh = new SkinnedMesh(geometry, material);
  mesh.add(...bones);
  mesh.bind(new Skeleton(bones));
  mesh.boundingBox = new Box3();
  mesh.boundingSphere = new Sphere();
  return mesh;
}

export function buildSegmentMeshes(fitted) {
  const group = new Group();
  const batches = new Map();
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  for (const cell of fitted.voxels) {
    const k = cell.garmentId && !cell.cloth ? cell.garmentId + '/rigid'
      : [cell.garmentId ?? '', cell.bone, Boolean(cell.cloth)].join('/');
    if (!batches.has(k)) batches.set(k, new Map());
    const segments = batches.get(k);
    if (!segments.has(cell.bone)) segments.set(cell.bone, []);
    segments.get(cell.bone).push(cell);
  }
  for (const [id, segments] of batches) {
    const { garmentId = '', bone, cloth = false } = segments.values().next().value[0];
    const part = batchMesh(segments, fitted.cage.voxelSizeMeters, material);
    part.name = id;
    part.userData = { garmentId, bone: part.isSkinnedMesh ? null : bone, cloth };
    part.matrixAutoUpdate = false;
    part.castShadow = part.receiveShadow = true;
    group.add(part);
  }
  return group;
}

export function poseSegments(group, matrices, drape) {
  const bounds = new Box3();
  for (const mesh of group.children) {
    if (mesh.isSkinnedMesh) {
      // Updating posed bounds from the bone boxes avoids a CPU skinning
      // pass over the entire garment every frame.
      mesh.boundingBox.makeEmpty();
      for (const joint of mesh.skeleton.bones) {
        joint.matrix.fromArray(matrices[joint.name]);
        mesh.boundingBox.union(bounds.copy(joint.userData.bindBounds).applyMatrix4(joint.matrix));
      }
      mesh.boundingBox.getBoundingSphere(mesh.boundingSphere);
      continue;
    }
    const { bone, cloth, garmentId } = mesh.userData;
    mesh.matrix.fromArray(matrices[bone]);
    if (cloth) {
      const panel = drape[garmentId];
      // Affine shear on the entire, pinned panel. This is the same deformation
      // the SAT checker evaluates, including the faces between adjacent cells.
      const slope = panel.travelM / (panel.pinYM - panel.hemYM);
      const offset = heroDrapeOffset(panel, panel.hemYM) + slope * panel.hemYM;
      const e = mesh.matrix.elements;
      for (let i = 0; i < 3; i++) {
        e[4 + i] += slope * e[8 + i];
        e[12 + i] -= offset * e[8 + i];
      }
    }
    mesh.matrixWorldNeedsUpdate = true;
  }
  group.updateMatrixWorld(true);
}
