import { decodePngBufferToRgba } from '../../art/atlas/software-ortho-baker.mjs';

function opaqueRectangles(texture, columns, offset, alphaCutoff) {
  const { width, height, rgba } = texture;
  const cellWidth = width / columns;
  const origin = offset * width;
  const pixel = (x) => Math.max(0, Math.min(width - 1, Math.floor(x)));
  const first = pixel(origin + 0.5);
  const last = pixel(origin + cellWidth - 0.5);
  const rectangles = [];
  let previous = new Map();
  for (let y = 0; y < height; y += 1) {
    const row = new Map();
    let x = first;
    while (x <= last) {
      if (rgba[4 * (y * width + x) + 3] / 255 < alphaCutoff) {
        x += 1;
        continue;
      }
      const start = x;
      x += 1;
      while (x <= last && rgba[4 * (y * width + x) + 3] / 255 >= alphaCutoff) x += 1;

      const key = `${start}:${x}`;
      let rectangle = previous.get(key);
      if (!rectangle) {
        // Match the half-texel inset used by the Godot habitat shader.
        const left = start === first ? 0 : (start - origin - 0.5) / (cellWidth - 1);
        const right = x > last ? 1 : (x - origin - 0.5) / (cellWidth - 1);
        rectangle = [left, right, y / height, 0];
        rectangles.push(rectangle);
      }
      rectangle[3] = (y + 1) / height;
      row.set(key, rectangle);
    }
    previous = row;
  }
  return rectangles;
}

function clipEdge(vertices, axis, boundary, lower) {
  if (vertices.length === 0) return vertices;
  const inside = (vertex) => lower ? vertex[axis] >= boundary
    : vertex[axis] < boundary || (boundary === 1 && vertex[axis] === 1);
  const result = [];
  let start = vertices.at(-1);
  for (const end of vertices) {
    if (inside(start) !== inside(end)) {
      const t = (boundary - start[axis]) / (end[axis] - start[axis]);
      const intersection = start.map((value, index) => value + t * (end[index] - value));
      intersection[axis] = boundary;
      result.push(intersection);
    }
    if (inside(end)) result.push(end);
    start = end;
  }
  return result;
}

function appendInterpolated(output, input, stride, indices, vertex) {
  const [,, weightA, weightB] = vertex;
  const weightC = 1 - weightA - weightB;
  const [i, j, k] = indices.map((index) => index * stride);
  for (let axis = 0; axis < stride; axis += 1) {
    output.push(weightA * input[i + axis] + weightB * input[j + axis] + weightC * input[k + axis]);
  }
}

function cutoutPrimitive(primitive, uv, rectangles) {
  const { indices, positions, normals, material } = primitive;
  const { vertexColors } = material;
  const newPositions = [];
  const newNormals = [];
  const newColors = [];
  const count = indices?.length ?? positions.length / 3;
  const colorStride = vertexColors ? vertexColors.length / (positions.length / 3) : 0;
  for (let i = 0; i < count; i += 3) {
    const corners = [0, 1, 2].map((j) => indices?.[i + j] ?? i + j);
    const vertices = corners.map((vertex, index) => [uv[2 * vertex], uv[2 * vertex + 1], Number(index === 0), Number(index === 1)]);
    for (const [left, right, top, bottom] of rectangles) {
      let clipped = clipEdge(vertices, 0, left, true);
      clipped = clipEdge(clipped, 0, right, false);
      clipped = clipEdge(clipped, 1, top, true);
      clipped = clipEdge(clipped, 1, bottom, false);
      for (let j = 1; j + 1 < clipped.length; j += 1) {
        for (const vertex of [clipped[0], clipped[j], clipped[j + 1]]) {
          appendInterpolated(newPositions, positions, 3, corners, vertex);
          if (normals) appendInterpolated(newNormals, normals, 3, corners, vertex);
          if (vertexColors) appendInterpolated(newColors, vertexColors, colorStride, corners, vertex);
        }
      }
    }
  }
  return {
    indices: null,
    positions: Float32Array.from(newPositions),
    normals: normals && Float32Array.from(newNormals),
    material: { ...material, vertexColors: vertexColors && Float32Array.from(newColors) },
  };
}

export function prepareRound4FoliageCutout(primitive, uv, definition) {
  const columns = definition?.ground_cover_atlas_columns;
  const png = definition?.albedo_texture_png_base64;
  if (!png || !(columns > 1)) return null;
  const texture = decodePngBufferToRgba(Buffer.from(png, 'base64'));
  const offset = definition.ground_cover_atlas_offset;
  const alphaCutoff = definition.alpha_cutoff;
  if (!uv || uv.length !== primitive.positions.length / 3 * 2 || !Number.isInteger(columns)
      || texture.width / columns <= 1 || texture.width % columns !== 0
      || !Number.isFinite(offset) || !(alphaCutoff >= 0 && alphaCutoff <= 1)) {
    throw new Error(`Invalid captured ground-cover atlas for ${definition.material_key}`);
  }
  const forms = new Map();
  return (instanceOffset) => {
    if (!forms.has(instanceOffset)) {
      const rectangles = opaqueRectangles(texture, columns, offset + instanceOffset, alphaCutoff);
      forms.set(instanceOffset, cutoutPrimitive(primitive, uv, rectangles));
    }
    return forms.get(instanceOffset);
  };
}
