import { Matrix3, Matrix4, Vector3 } from 'three';

const DEG = Math.PI / 180;
const DIAGONAL = Math.SQRT1_2;
const AO_DIRECTIONS = [[1, 0], [0, 1], [-1, 0], [0, -1], [DIAGONAL, DIAGONAL],
  [-DIAGONAL, DIAGONAL], [-DIAGONAL, -DIAGONAL], [DIAGONAL, -DIAGONAL]];

// Take a snapshot while this pose is active. Each position comes from the
// visible runtime buffer, including the bone and cloth transforms on the group.
export function snapshotHeroMesh(group) {
  group.updateWorldMatrix(true, true);
  const parts = [];
  const normalMatrix = new Matrix3();
  const point = new Vector3();
  const normal = new Vector3();
  group.traverseVisible((mesh) => {
    if (!mesh.isMesh) return;
    const position = mesh.geometry.getAttribute('position');
    const normals = mesh.geometry.getAttribute('normal');
    const colors = mesh.geometry.getAttribute('color');
    if (!position?.count) return;
    if (!normals) throw new Error(`Proof mesh ${mesh.name} has no surface normals`);
    const material = mesh.material;
    if (Array.isArray(material)) throw new Error(`Proof mesh ${mesh.name} has multiple materials`);
    const vertices = new Float32Array(position.count * 3);
    const directions = new Float32Array(vertices.length);
    const rgb = new Float32Array(vertices.length);
    normalMatrix.getNormalMatrix(mesh.matrixWorld);
    // Skinned hero batches have exactly one rigid influence per vertex.
    // Read Three's actual posed positions and the matching inverse-transpose
    // (including any parent transform), without averaging hard face normals.
    let boneNormals;
    const { skinIndex, skinWeight } = mesh.geometry.attributes;
    if (mesh.isSkinnedMesh) {
      mesh.updateMatrixWorld(true);
      boneNormals = mesh.skeleton.bones.map((bone, i) => {
        const matrix = new Matrix4().multiplyMatrices(mesh.matrixWorld, mesh.bindMatrixInverse)
          .multiply(bone.matrixWorld).multiply(mesh.skeleton.boneInverses[i]).multiply(mesh.bindMatrix);
        return new Matrix3().getNormalMatrix(matrix);
      });
    }
    for (let i = 0; i < position.count; i += 1) {
      const offset = i * 3;
      if (boneNormals && (skinWeight.getX(i) !== 1 || skinWeight.getY(i) !== 0 ||
          skinWeight.getZ(i) !== 0 || skinWeight.getW(i) !== 0)) {
        throw new Error(`Proof mesh ${mesh.name} does not have rigid skin weights`);
      }
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).toArray(vertices, offset);
      const matrix = boneNormals ? boneNormals[skinIndex.getX(i)] : normalMatrix;
      normal.fromBufferAttribute(normals, i).applyNormalMatrix(matrix).toArray(directions, offset);
      rgb[offset] = (material.color?.r ?? 1) * (colors?.getX(i) ?? 1);
      rgb[offset + 1] = (material.color?.g ?? 1) * (colors?.getY(i) ?? 1);
      rgb[offset + 2] = (material.color?.b ?? 1) * (colors?.getZ(i) ?? 1);
    }
    parts.push({ vertices, directions, rgb, indices: mesh.geometry.index?.array,
      roughness: material.roughness ?? 0.8, metalness: material.metalness ?? 0 });
  });
  if (!parts.length) throw new Error('No visible hero meshes to render');
  return parts;
}

function frameBasis(direction) {
  const normal = direction.clone().normalize();
  const right = new Vector3(0, 1, 0).cross(normal).normalize();
  return { normal, right, up: normal.clone().cross(right) };
}

function product(vector, x, y, z) {
  return vector.x * x + vector.y * y + vector.z * z;
}

function projection(parts, frame, ppm, offsetX, offsetY) {
  return parts.map(({ vertices }) => {
    const projected = new Float32Array(vertices.length);
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i], y = vertices[i + 1], z = vertices[i + 2];
      projected[i] = offsetX + ppm * product(frame.right, x, y, z);
      projected[i + 1] = offsetY - ppm * product(frame.up, x, y, z);
      projected[i + 2] = product(frame.normal, x, y, z);
    }
    return projected;
  });
}

function rasterize(parts, projected, width, height, shadePixel) {
  const zBuffer = new Float32Array(width * height).fill(-Infinity);
  for (const [partIndex, part] of parts.entries()) {
    const points = projected[partIndex];
    const indices = part.indices;
    const count = indices?.length ?? points.length / 3;
    for (let i = 0; i < count; i += 3) {
      const a = (indices?.[i] ?? i) * 3;
      const b = (indices?.[i + 1] ?? (i + 1)) * 3;
      const c = (indices?.[i + 2] ?? (i + 2)) * 3;
      const ax = points[a], ay = points[a + 1], az = points[a + 2];
      const bx = points[b], by = points[b + 1], bz = points[b + 2];
      const cx = points[c], cy = points[c + 1], cz = points[c + 2];
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (area >= -1e-8) continue;
      const left = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
      const right = Math.min(width - 1, Math.ceil(Math.max(ax, bx, cx)));
      const top = Math.max(0, Math.floor(Math.min(ay, by, cy)));
      const bottom = Math.min(height - 1, Math.ceil(Math.max(ay, by, cy)));
      const xStepA = (by - cy) / area;
      const xStepB = (cy - ay) / area;
      for (let y = top; y <= bottom; y += 1) {
        const py = y + 0.5;
        let wa = ((cx - bx) * (py - by) - (cy - by) * (left + 0.5 - bx)) / area;
        let wb = ((ax - cx) * (py - cy) - (ay - cy) * (left + 0.5 - cx)) / area;
        for (let x = left; x <= right; x += 1, wa += xStepA, wb += xStepB) {
          const wc = 1 - wa - wb;
          if (wa < -1e-6 || wb < -1e-6 || wc < -1e-6) continue;
          const pixel = y * width + x;
          const depth = wa * az + wb * bz + wc * cz;
          if (depth <= zBuffer[pixel]) continue;
          zBuffer[pixel] = depth;
          shadePixel?.(pixel, partIndex, a, b, c, wa, wb, wc);
        }
      }
    }
  }
  return zBuffer;
}

function createShadowMap(parts, lightDirection) {
  const frame = frameBasis(lightDirection);
  // Orthographic light-space buffer covering both the model and the ground
  // underneath it. Project directly against its real (posed) geometry.
  const resolution = 640;
  const ppm = resolution / 2.7;
  const offsetX = resolution * 0.5;
  const offsetY = resolution * 0.5 + 0.9 * frame.up.y * ppm;
  const projected = projection(parts, frame, ppm, offsetX, offsetY);
  const depth = rasterize(parts, projected, resolution, resolution);
  return { frame, depth, resolution, ppm, offsetX, offsetY };
}

function shadowAt(shadow, x, y, z, radius) {
  const { frame, depth, resolution, ppm, offsetX, offsetY } = shadow;
  const sx = offsetX + ppm * product(frame.right, x, y, z);
  const sy = offsetY - ppm * product(frame.up, x, y, z);
  if (sx < radius || sx >= resolution - radius || sy < radius || sy >= resolution - radius) return 0;
  const threshold = product(frame.normal, x, y, z) + 0.003;
  let occluded = 0;
  for (let j = -1; j <= 1; j += 1) {
    const row = Math.floor(sy + j * radius) * resolution;
    for (let i = -1; i <= 1; i += 1) {
      occluded += Number(depth[row + Math.floor(sx + i * radius)] > threshold);
    }
  }
  return occluded / 9;
}

function toDisplay(linear) {
  const clamped = Math.min(1, Math.max(0, linear));
  return 255 * (clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055);
}

function vertexLighting(parts, frame, shadow, key, fill, rim) {
  const half = key.clone().add(frame.normal).normalize();
  return parts.map(({ vertices, directions, rgb, roughness, metalness }) => {
    const lit = new Float32Array(vertices.length);
    const cameraNormals = new Float32Array(vertices.length);
    const specPower = 8 + (1 - roughness) ** 2 * 76;
    for (let i = 0; i < vertices.length; i += 3) {
      const nx = directions[i], ny = directions[i + 1], nz = directions[i + 2];
      const keyFacing = Math.max(0, product(key, nx, ny, nz));
      const blocked = keyFacing > 0 && shadowAt(shadow, vertices[i] + nx * 0.002,
        vertices[i + 1] + ny * 0.002, vertices[i + 2] + nz * 0.002, 1.45);
      const keyIntensity = keyFacing * 0.76 * (1 - blocked * 0.46);
      const fillIntensity = Math.max(0, product(fill, nx, ny, nz)) * 0.28;
      const rimIntensity = Math.max(0, product(rim, nx, ny, nz)) * 0.30;
      const ambient = 0.48 + 0.06 * ny;
      const specular = Math.max(0, product(half, nx, ny, nz)) ** specPower
        * (0.017 + 0.26 * metalness) * keyFacing * (1 - blocked);
      lit[i] = rgb[i] * (ambient + keyIntensity * 1.04 + fillIntensity + rimIntensity * 0.92) + specular;
      lit[i + 1] = rgb[i + 1] * (ambient + keyIntensity + fillIntensity + rimIntensity) + specular;
      lit[i + 2] = rgb[i + 2] * (ambient + keyIntensity * 0.96 + fillIntensity + rimIntensity * 1.09) + specular;
      cameraNormals[i] = product(frame.right, nx, ny, nz);
      cameraNormals[i + 1] = -product(frame.up, nx, ny, nz);
      cameraNormals[i + 2] = product(frame.normal, nx, ny, nz);
    }
    return { lit, cameraNormals };
  });
}

function groundContacts(parts) {
  const feet = [{ y: Infinity, minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity },
    { y: Infinity, minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity }];
  for (const { vertices } of parts) {
    for (let i = 0; i < vertices.length; i += 3) {
      const foot = feet[Number(vertices[i] >= 0)];
      foot.y = Math.min(foot.y, vertices[i + 1]);
    }
  }
  for (const { vertices } of parts) {
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i], y = vertices[i + 1], z = vertices[i + 2];
      const foot = feet[Number(x >= 0)];
      if (y > foot.y + 0.075) continue;
      foot.minX = Math.min(x, foot.minX);
      foot.maxX = Math.max(x, foot.maxX);
      foot.minZ = Math.min(z, foot.minZ);
      foot.maxZ = Math.max(z, foot.maxZ);
    }
  }
  return feet.filter(({ y }) => Number.isFinite(y)).map((foot) => ({
    x: (foot.minX + foot.maxX) / 2,
    z: (foot.minZ + foot.maxZ) / 2,
    rx: (foot.maxX - foot.minX) / 2 + 0.065,
    rz: (foot.maxZ - foot.minZ) / 2 + 0.04,
    opacity: 0.23 * Math.exp(-((Math.max(0, foot.y) / 0.065) ** 2)),
  }));
}

function renderBackdrop({ width, height, frame, ppm, offsetX, offsetY, shadow, contacts, ground }) {
  const image = new Uint8ClampedArray(width * height * 4);
  const { right, up, normal } = frame;
  const eyeLevel = normal.y <= 0.025;
  const contactScreenX = contacts.map((foot) => offsetX + ppm * product(right, foot.x, 0, foot.z));
  for (let y = 0; y < height; y += 1) {
    const v = (offsetY - y - 0.5) / ppm;
    const floorX = eyeLevel ? 0 : v * (up.x - up.y * normal.x / normal.y);
    const floorZ = eyeLevel ? 0 : v * (up.z - up.y * normal.z / normal.y);
    const grad = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const radial = 19 * ((x / width) - 0.5) ** 2;
      const tone = 242 - 13 * grad - radial + 4 * Math.sin(grad * Math.PI);
      let shade = 0;
      if (ground && eyeLevel && Math.abs(y - offsetY) < ppm * 0.055) {
        for (const [i, foot] of contacts.entries()) {
          const u = (x - contactScreenX[i]) / (ppm * 0.10);
          const w = (y - offsetY - ppm * 0.007) / (ppm * 0.014);
          shade += foot.opacity * Math.exp(-(u * u + w * w));
        }
      } else if (ground && !eyeLevel) {
        const u = (x + 0.5 - offsetX) / ppm;
        const wx = floorX + right.x * u;
        const wz = floorZ + right.z * u;
        if (Math.abs(wx) < 1.25 && Math.abs(wz) < 1.5) {
          const distanceSquared = wx * wx + wz * wz;
          shade = 0.14 * shadowAt(shadow, wx, 0, wz, 5.5 + 4 * Math.sqrt(distanceSquared))
            * Math.exp(-2.6 * distanceSquared);
          for (const foot of contacts) {
            shade += foot.opacity * Math.exp(-(((wx - foot.x) / foot.rx) ** 2 + ((wz - foot.z) / foot.rz) ** 2));
          }
        }
      }
      const p = (y * width + x) * 4;
      image[p] = (tone + 3) * (1 - shade);
      image[p + 1] = tone * (1 - shade);
      image[p + 2] = (tone - 5) * (1 - shade);
      image[p + 3] = 255;
    }
  }
  return image;
}

function applyScreenOcclusion(image, depth, normals, width, height, ppm) {
  const probes = [0.012, 0.025, 0.043].flatMap((radius) => AO_DIRECTIONS.map(([x, y]) => ({
    dx: Math.round(radius * ppm * x), dy: Math.round(radius * ppm * y),
  })));
  const border = Math.ceil(0.043 * ppm);
  for (let y = border; y < height - border; y += 1) {
    for (let x = border; x < width - border; x += 1) {
      const i = y * width + x;
      const currentDepth = depth[i];
      if (currentDepth === -Infinity) continue;
      const nx = normals[i * 3], ny = normals[i * 3 + 1], nz = normals[i * 3 + 2];
      let occlusion = 0;
      for (const { dx, dy } of probes) {
        const dz = depth[i + dy * width + dx] - currentDepth;
        if (!(dz > 0.0015 && dz < 0.095)) continue;
        const vx = dx / ppm;
        const vy = dy / ppm;
        const distance = Math.sqrt(vx * vx + vy * vy + dz * dz);
        const alignment = (nx * vx + ny * vy + nz * dz) / distance;
        occlusion += Math.max(0, alignment - 0.10) * Math.max(0, 1 - distance / 0.10);
      }
      const tone = 1 - Math.min(0.24, 0.78 * occlusion / probes.length);
      image[i * 4] *= tone;
      image[i * 4 + 1] *= tone;
      image[i * 4 + 2] *= tone;
    }
  }
}

function downsample(image, width, height, samples) {
  if (samples === 1) return image;
  const output = new Uint8ClampedArray(width * height * 4);
  const rasterWidth = width * samples;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dest = (y * width + x) * 4;
      const src = ((y * samples) * rasterWidth + x * samples) * 4;
      const below = src + rasterWidth * 4;
      for (let channel = 0; channel < 3; channel += 1) {
        const c = src + channel;
        const d = below + channel;
        output[dest + channel] = (image[c] + image[c + 4] + image[d] + image[d + 4]) / 4;
      }
      output[dest + 3] = 255;
    }
  }
  return output;
}

export function renderStudioFrame(parts, {
  width, height, yaw, pitch, span, aimY, offset = 0, ground = true, samples = 2,
}) {
  const yawR = yaw * DEG;
  const pitchR = pitch * DEG;
  const frame = frameBasis(new Vector3(Math.sin(yawR) * Math.cos(pitchR), Math.sin(pitchR),
    Math.cos(yawR) * Math.cos(pitchR)));
  const worldUp = new Vector3(0, 1, 0);
  const key = new Vector3(-0.50, 0.72, 0.48).normalize().applyAxisAngle(worldUp, yawR);
  const fill = new Vector3(0.70, 0.48, 0.70).normalize().applyAxisAngle(worldUp, yawR);
  const rim = new Vector3(0.62, 0.38, -0.75).normalize().applyAxisAngle(worldUp, yawR);
  const rasterWidth = width * samples;
  const rasterHeight = height * samples;
  const ppm = rasterHeight / span;
  const offsetX = rasterWidth * 0.5 + ppm * offset;
  const offsetY = rasterHeight * 0.5 + ppm * aimY * frame.up.y;
  const shadow = createShadowMap(parts, key);
  const contacts = ground ? groundContacts(parts) : [];
  const image = renderBackdrop({ width: rasterWidth, height: rasterHeight, frame,
    ppm, offsetX, offsetY, shadow, contacts, ground });
  const projected = projection(parts, frame, ppm, offsetX, offsetY);
  const lighting = vertexLighting(parts, frame, shadow, key, fill, rim);
  const normals = new Float32Array(rasterWidth * rasterHeight * 3);
  const depth = rasterize(parts, projected, rasterWidth, rasterHeight, (pixel, part, a, b, c, wa, wb, wc) => {
    const { lit, cameraNormals } = lighting[part];
    for (let j = 0; j < 3; j += 1) {
      image[pixel * 4 + j] = toDisplay(lit[a + j] * wa + lit[b + j] * wb + lit[c + j] * wc);
      normals[pixel * 3 + j] = cameraNormals[a + j] * wa + cameraNormals[b + j] * wb + cameraNormals[c + j] * wc;
    }
  });
  applyScreenOcclusion(image, depth, normals, rasterWidth, rasterHeight, ppm);
  return {
    pixels: downsample(image, width, height, samples),
    yAt: (meters) => (offsetY - ppm * meters * frame.up.y) / samples,
    vertices: parts.reduce((sum, part) => sum + part.vertices.length / 3, 0),
    triangles: parts.reduce((sum, part) => sum + (part.indices?.length ?? part.vertices.length / 3) / 3, 0),
  };
}
