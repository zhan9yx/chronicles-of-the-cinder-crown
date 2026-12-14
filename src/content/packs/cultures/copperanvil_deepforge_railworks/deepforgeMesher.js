/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/deepforgeMesher.js
 * Pure-JS lazy greedy micro-voxel mesher, 6-BFS zero-floating-voxel verifier,
 * articulated steam-golem rig builder/animator, and ResourceScope-safe disposal
 * for Track C Subagent C4-02 (`pack_c4_culture_copperanvil_deepforge_railworks`).
 */

export const TINT_CHANNELS = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

function cleanZero(n) {
  const rounded = Math.round(n * 1e6) / 1e6;
  return rounded === 0 ? 0 : rounded;
}

function modulateHexForState(hex, prosperityState) {
  if (prosperityState !== 'ruined' && prosperityState !== 'weathered') {
    return hex >>> 0;
  }
  const factor = prosperityState === 'ruined' ? 0.72 : 0.88;
  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

/**
 * Computes exact AABB bounds in meters from stepped micro-voxel box tuples:
 * [gx, gy, gz, sx, sy, sz, colorHex, tintChannelName, keepInLod1, jointId?]
 */
export function computeSteppedBounds(boxes, voxelSizeMeters) {
  if (!Array.isArray(boxes) || boxes.length === 0) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
    };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  return {
    min: {
      x: cleanZero(minGx * voxelSizeMeters),
      y: cleanZero(minGy * voxelSizeMeters),
      z: cleanZero(minGz * voxelSizeMeters),
    },
    max: {
      x: cleanZero(maxGx * voxelSizeMeters),
      y: cleanZero(maxGy * voxelSizeMeters),
      z: cleanZero(maxGz * voxelSizeMeters),
    },
  };
}

/**
 * Verifies via 3D 6-connected Breadth-First Search (+X, -X, +Y, -Y, +Z, -Z) that
 * every occupied voxel above ground (gy > 0) connects continuously to the grounded
 * foundation/floor plane (gy <= 0), leaving 0 floating voxels.
 */
export function verifyZeroFloatingVoxels6Bfs(boxes) {
  if (!Array.isArray(boxes) || boxes.length === 0) {
    return { ok: false, totalOccupiedVoxels: 0, floatingVoxelCount: 0 };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const totalCells = dimX * dimY * dimZ;

  const occupied = new Uint8Array(totalCells);
  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          occupied[yOff + x0 + dx] = 1;
        }
      }
    }
  }

  let totalOccupiedVoxels = 0;
  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalCells);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < dimZ; iz += 1) {
    for (let iy = 0; iy < dimY; iy += 1) {
      const worldGy = minGy + iy;
      for (let ix = 0; ix < dimX; ix += 1) {
        const idx = iz * strideZ + iy * strideY + ix;
        if (occupied[idx] === 1) {
          totalOccupiedVoxels += 1;
          if (worldGy <= 0) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        }
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const iz = Math.floor(cur / strideZ);
    const rem = cur - iz * strideZ;
    const iy = Math.floor(rem / strideY);
    const ix = rem - iy * strideY;

    if (ix + 1 < dimX) {
      const n = cur + 1;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix - 1 >= 0) {
      const n = cur - 1;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy + 1 < dimY) {
      const n = cur + strideY;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy - 1 >= 0) {
      const n = cur - strideY;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz + 1 < dimZ) {
      const n = cur + strideZ;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz - 1 >= 0) {
      const n = cur - strideZ;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const floatingVoxelCount = totalOccupiedVoxels - tail;
  return {
    ok: totalOccupiedVoxels > 0 && floatingVoxelCount === 0,
    totalOccupiedVoxels,
    reachableCount: tail,
    floatingVoxelCount,
  };
}

export function deriveSimplifiedLod1Boxes(boxes) {
  let minGy = Infinity;
  for (let i = 0; i < boxes.length; i += 1) {
    if (boxes[i][1] < minGy) minGy = boxes[i][1];
  }
  const filtered = [];
  for (let i = 0; i < boxes.length; i += 1) {
    const box = boxes[i];
    const keep = box[8] !== false;
    if (keep || box[1] === minGy || box[1] === 0) {
      filtered.push(box);
    }
  }
  if (filtered.length >= boxes.length && boxes.length > 5) {
    return boxes.slice(0, Math.max(5, Math.floor(boxes.length * 0.72)));
  }
  return filtered;
}

/**
 * Builds 6-axis 2D greedy-merged micro-voxel quad buffers from stepped boxes.
 */
export function buildGreedyMicroVoxelMesh(boxes, voxelSizeMeters, options = {}) {
  const prosperityState = options.prosperityState || 'flourishing';
  const pivotOffset = options.pivotOffset || { x: 0, y: 0, z: 0 };

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const grid = new Int32Array(dimX * dimY * dimZ);

  const paletteColors = [0];
  const paletteTints = [0];
  const paletteLookup = new Map();

  function getPaletteToken(rawHex, tintName) {
    const modHex = modulateHexForState(rawHex, prosperityState);
    const tintCode = TINT_CHANNELS[tintName] ?? 0;
    const key = `${modHex}:${tintCode}`;
    let token = paletteLookup.get(key);
    if (!token) {
      token = paletteColors.length;
      paletteColors.push(modHex);
      paletteTints.push(tintCode);
      paletteLookup.set(key, token);
    }
    return token;
  }

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, rawHex, tintName = 'primary'] = boxes[i];
    const token = getPaletteToken(rawHex, tintName);
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          grid[yOff + x0 + dx] = token;
        }
      }
    }
  }

  function sampleCell(ix, iy, iz) {
    if (ix < 0 || ix >= dimX || iy < 0 || iy >= dimY || iz < 0 || iz >= dimZ) {
      return 0;
    }
    return grid[iz * strideZ + iy * strideY + ix];
  }

  const posList = [];
  const normList = [];
  const colList = [];
  const uvList = [];
  const tintList = [];
  const idxList = [];
  let quadCount = 0;

  function emitQuad(v0, v1, v2, v3, normal, spanU, spanV, token) {
    const baseVertex = posList.length / 3;
    const hex = paletteColors[token];
    const tintCode = paletteTints[token];
    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;

    const verts = [v0, v1, v2, v3];
    const uvs = [
      [0, 0],
      [spanU * voxelSizeMeters, 0],
      [spanU * voxelSizeMeters, spanV * voxelSizeMeters],
      [0, spanV * voxelSizeMeters],
    ];

    for (let k = 0; k < 4; k += 1) {
      posList.push(
        cleanZero(verts[k][0] * voxelSizeMeters - pivotOffset.x),
        cleanZero(verts[k][1] * voxelSizeMeters - pivotOffset.y),
        cleanZero(verts[k][2] * voxelSizeMeters - pivotOffset.z)
      );
      normList.push(normal[0], normal[1], normal[2]);
      colList.push(r, g, b);
      uvList.push(cleanZero(uvs[k][0]), cleanZero(uvs[k][1]));
      tintList.push(tintCode);
    }

    idxList.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function sweepGreedyMask(mask, width, height, emitRect) {
    for (let v = 0; v < height; v += 1) {
      for (let u = 0; u < width; ) {
        const token = mask[v * width + u];
        if (token === 0) {
          u += 1;
          continue;
        }
        let w = 1;
        while (u + w < width && mask[v * width + u + w] === token) w += 1;
        let h = 1;
        let canGrow = true;
        while (v + h < height && canGrow) {
          const rowOff = (v + h) * width;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowOff + u + k] !== token) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) h += 1;
        }
        emitRect(u, v, w, h, token);
        for (let dv = 0; dv < h; dv += 1) {
          const rowOff = (v + dv) * width;
          for (let du = 0; du < w; du += 1) {
            mask[rowOff + u + du] = 0;
          }
        }
        u += w;
      }
    }
  }

  // +Y and -Y faces
  {
    const maskPos = new Int32Array(dimX * dimZ);
    const maskNeg = new Int32Array(dimX * dimZ);
    for (let iy = 0; iy < dimY; iy += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iz = 0; iz < dimZ; iz += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix, iy + 1, iz) === 0) maskPos[iz * dimX + ix] = cur;
          if (sampleCell(ix, iy - 1, iz) === 0) maskNeg[iz * dimX + ix] = cur;
        }
      }
      const wyTop = minGy + iy + 1;
      const wyBot = minGy + iy;
      sweepGreedyMask(maskPos, dimX, dimZ, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const z0 = minGz + v;
        const z1 = z0 + h;
        emitQuad([x0, wyTop, z1], [x1, wyTop, z1], [x1, wyTop, z0], [x0, wyTop, z0], [0, 1, 0], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimX, dimZ, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const z0 = minGz + v;
        const z1 = z0 + h;
        emitQuad([x0, wyBot, z0], [x1, wyBot, z0], [x1, wyBot, z1], [x0, wyBot, z1], [0, -1, 0], w, h, token);
      });
    }
  }

  // +Z and -Z faces
  {
    const maskPos = new Int32Array(dimX * dimY);
    const maskNeg = new Int32Array(dimX * dimY);
    for (let iz = 0; iz < dimZ; iz += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix, iy, iz + 1) === 0) maskPos[iy * dimX + ix] = cur;
          if (sampleCell(ix, iy, iz - 1) === 0) maskNeg[iy * dimX + ix] = cur;
        }
      }
      const wzFront = minGz + iz + 1;
      const wzBack = minGz + iz;
      sweepGreedyMask(maskPos, dimX, dimY, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([x0, y0, wzFront], [x1, y0, wzFront], [x1, y1, wzFront], [x0, y1, wzFront], [0, 0, 1], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimX, dimY, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([x1, y0, wzBack], [x0, y0, wzBack], [x0, y1, wzBack], [x1, y1, wzBack], [0, 0, -1], w, h, token);
      });
    }
  }

  // +X and -X faces
  {
    const maskPos = new Int32Array(dimZ * dimY);
    const maskNeg = new Int32Array(dimZ * dimY);
    for (let ix = 0; ix < dimX; ix += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let iz = 0; iz < dimZ; iz += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix + 1, iy, iz) === 0) maskPos[iy * dimZ + iz] = cur;
          if (sampleCell(ix - 1, iy, iz) === 0) maskNeg[iy * dimZ + iz] = cur;
        }
      }
      const wxRight = minGx + ix + 1;
      const wxLeft = minGx + ix;
      sweepGreedyMask(maskPos, dimZ, dimY, (u, v, w, h, token) => {
        const z0 = minGz + u;
        const z1 = z0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([wxRight, y0, z1], [wxRight, y0, z0], [wxRight, y1, z0], [wxRight, y1, z1], [1, 0, 0], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimZ, dimY, (u, v, w, h, token) => {
        const z0 = minGz + u;
        const z1 = z0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([wxLeft, y0, z0], [wxLeft, y0, z1], [wxLeft, y1, z1], [wxLeft, y1, z0], [-1, 0, 0], w, h, token);
      });
    }
  }

  const positions = new Float32Array(posList);
  const normals = new Float32Array(normList);
  const colors = new Float32Array(colList);
  const uvs = new Float32Array(uvList);
  const tintChannel = new Uint8Array(tintList);
  const indices = new Uint32Array(idxList);

  let bMinX = Infinity;
  let bMinY = Infinity;
  let bMinZ = Infinity;
  let bMaxX = -Infinity;
  let bMaxY = -Infinity;
  let bMaxZ = -Infinity;

  for (let i = 0; i < positions.length; i += 3) {
    const px = positions[i];
    const py = positions[i + 1];
    const pz = positions[i + 2];
    if (px < bMinX) bMinX = px;
    if (py < bMinY) bMinY = py;
    if (pz < bMinZ) bMinZ = pz;
    if (px > bMaxX) bMaxX = px;
    if (py > bMaxY) bMaxY = py;
    if (pz > bMaxZ) bMaxZ = pz;
  }

  return {
    voxelSizeMeters,
    primitiveCount: boxes.length,
    quadCount,
    vertexCount: positions.length / 3,
    triangleCount: indices.length / 3,
    indexCount: indices.length,
    bounds: {
      min: { x: cleanZero(bMinX), y: cleanZero(bMinY), z: cleanZero(bMinZ) },
      max: { x: cleanZero(bMaxX), y: cleanZero(bMaxY), z: cleanZero(bMaxZ) },
    },
    attributes: {
      position: positions,
      normal: normals,
      color: colors,
      uv: uvs,
      tintChannel,
    },
    indices,
  };
}

/**
 * Builds an articulated multi-joint rig for c4_ca_mon_steam_slag_furnace_golem.
 */
export function buildArticulatedGolemRig(spec, options = {}) {
  const vs = Number(options.voxelSizeMeters ?? spec.voxelSizeMeters);
  const prosperityState = options.prosperityState || 'flourishing';

  const boxesByJoint = new Map();
  for (let i = 0; i < spec.boxes.length; i += 1) {
    const box = spec.boxes[i];
    const jointId = box[9] || 'torso';
    if (!boxesByJoint.has(jointId)) {
      boxesByJoint.set(jointId, []);
    }
    boxesByJoint.get(jointId).push(box);
  }

  const joints = {};
  const children = [];
  for (const [jointId, jBoxes] of boxesByJoint.entries()) {
    const jDef = (spec.joints && spec.joints[jointId]) || {
      parent: jointId === 'torso' ? 'root' : 'torso',
      pivotGrid: [0, 0, 0],
    };
    const [pgx, pgy, pgz] = jDef.pivotGrid;
    const bindPosition = {
      x: cleanZero(pgx * vs),
      y: cleanZero(pgy * vs),
      z: cleanZero(pgz * vs),
    };
    const mesh = buildGreedyMicroVoxelMesh(jBoxes, vs, {
      prosperityState,
      pivotOffset: bindPosition,
    });
    const node = {
      name: `${spec.id}_${jointId}`,
      jointId,
      parentJointId: jDef.parent,
      bindPosition: { ...bindPosition },
      position: { ...bindPosition },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      primitiveCount: jBoxes.length,
      mesh,
    };
    joints[jointId] = node;
    children.push(node);
  }

  const lod0 = buildGreedyMicroVoxelMesh(spec.boxes, vs, { prosperityState });
  const lod1 = buildGreedyMicroVoxelMesh(deriveSimplifiedLod1Boxes(spec.boxes), vs, {
    prosperityState,
  });

  return {
    name: spec.id,
    assetId: spec.id,
    kind: 'ArticulatedSteamGolemMicroVoxelRig',
    rigCategory: spec.creatureConfig.rigCategory,
    sizeTier: spec.creatureConfig.sizeTier,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow: true,
    receiveShadow: true,
    drawCalls: spec.declaredDrawCalls,
    bounds: lod0.bounds,
    primitiveCount: lod0.primitiveCount,
    quadCount: lod0.quadCount,
    vertexCount: lod0.vertexCount,
    indexCount: lod0.indexCount,
    joints,
    children,
    animState: 'idle',
    animTime: 0,
    lod0: { level: 0, switchDistanceM: 0, ...lod0 },
    lod1: { level: 1, switchDistanceM: 32, ...lod1 },
  };
}

export function animateArticulatedGolemRig(rigGroup, animState = 'idle', elapsed = 0, dt = 0.016) {
  if (!rigGroup || !rigGroup.joints) return rigGroup;
  const t = Number(elapsed) || 0;
  rigGroup.animState = animState;
  rigGroup.animTime = cleanZero(t + (Number(dt) || 0.016));

  for (const j of Object.values(rigGroup.joints)) {
    j.position.x = j.bindPosition.x;
    j.position.y = j.bindPosition.y;
    j.position.z = j.bindPosition.z;
    j.rotation.x = 0;
    j.rotation.y = 0;
    j.rotation.z = 0;
  }

  const { torso, head, armL, armR, legL, legR } = rigGroup.joints;
  const wave = Math.sin(t * (animState === 'walk' ? 4.5 : animState === 'attack' ? 8.0 : 2.0));

  if (animState === 'defeat') {
    if (torso) torso.rotation.x = 1.18;
    if (head) head.rotation.x = 0.4;
    return rigGroup;
  }
  if (animState === 'stagger') {
    if (torso) torso.rotation.x = -0.25;
    if (armL) armL.rotation.z = 0.32;
    if (armR) armR.rotation.z = -0.32;
    return rigGroup;
  }
  if (animState === 'walk') {
    if (legL) legL.rotation.x = cleanZero(wave * 0.36);
    if (legR) legR.rotation.x = cleanZero(-wave * 0.36);
    if (armL) armL.rotation.x = cleanZero(-wave * 0.3);
    if (armR) armR.rotation.x = cleanZero(wave * 0.3);
  } else if (animState === 'attack') {
    if (armR) armR.rotation.x = cleanZero(-1.05 * Math.abs(wave));
    if (armL) armL.rotation.x = cleanZero(-0.55 * Math.abs(wave));
    if (torso) torso.rotation.y = cleanZero(wave * 0.18);
  } else {
    if (torso) torso.position.y = cleanZero(torso.bindPosition.y + Math.abs(wave) * 0.02);
    if (head) head.rotation.y = cleanZero(wave * 0.08);
  }
  return rigGroup;
}

/**
 * Lazily constructs a pure-JS micro-voxel visual handle for any of the 12 Deepforge
 * Railworks assets, supporting ResourceScope tracking and idempotent disposal.
 */
export function buildLazyDeepforgeVisualHandle(entry, spec, ctx = {}) {
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'commonwealth_copperanvil';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const isCreature = entry.category === 'creature';
  const bfsCheck =
    entry.category === 'building' ? verifyZeroFloatingVoxels6Bfs(spec.boxes) : null;

  let object3D;
  if (isCreature) {
    object3D = buildArticulatedGolemRig(spec, {
      voxelSizeMeters: entry.budget.voxelSizeMeters,
      prosperityState,
    });
    object3D.materialKeys = [...entry.budget.sharedMaterialKeys];
    object3D.userData = {
      assetId: entry.id,
      category: entry.category,
      domain: entry.domain,
      baseClass: entry.baseClass,
      polityId,
      prosperityState,
      variantSeed,
    };
  } else {
    const lod0 = buildGreedyMicroVoxelMesh(spec.boxes, entry.budget.voxelSizeMeters, {
      prosperityState,
    });
    const lod1 = buildGreedyMicroVoxelMesh(
      deriveSimplifiedLod1Boxes(spec.boxes),
      entry.budget.voxelSizeMeters,
      { prosperityState }
    );
    object3D = {
      name: entry.id,
      assetId: entry.id,
      kind: 'CopperanvilDeepforgeMicroVoxelAsset',
      isMicroVoxelAsset: true,
      category: entry.category,
      domain: entry.domain,
      polityId,
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      castShadow: entry.category !== 'dish_tableware',
      receiveShadow: true,
      drawCalls: entry.budget.declaredDrawCalls,
      materialKeys: [...entry.budget.sharedMaterialKeys],
      bounds: lod0.bounds,
      primitiveCount: lod0.primitiveCount,
      quadCount: lod0.quadCount,
      vertexCount: lod0.vertexCount,
      indexCount: lod0.indexCount,
      floatingVoxelAudit: bfsCheck,
      lod0: { level: 0, switchDistanceM: 0, ...lod0 },
      lod1: { level: 1, switchDistanceM: entry.category === 'building' ? 55 : 22, ...lod1 },
      userData: {
        assetId: entry.id,
        category: entry.category,
        domain: entry.domain,
        baseClass: entry.baseClass,
        polityId,
        prosperityState,
        variantSeed,
      },
    };
  }

  let isDisposed = false;
  let cancelScopeHook = null;

  function releaseBuffers() {
    if (isDisposed) return;
    isDisposed = true;
    if (cancelScopeHook) {
      const unsub = cancelScopeHook;
      cancelScopeHook = null;
      unsub();
    }
    if (object3D.lod0) {
      object3D.lod0.attributes = null;
      object3D.lod0.indices = null;
    }
    if (object3D.lod1) {
      object3D.lod1.attributes = null;
      object3D.lod1.indices = null;
    }
    if (object3D.joints) {
      for (const jNode of Object.values(object3D.joints)) {
        if (jNode.mesh) {
          jNode.mesh.attributes = null;
          jNode.mesh.indices = null;
        }
      }
    }
  }

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.onDispose === 'function') {
      cancelScopeHook = ctx.scope.onDispose(() => {
        cancelScopeHook = null;
        releaseBuffers();
      });
    } else if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(releaseBuffers, {
        id: `deepforge_visual_${entry.id}_${variantSeed}`,
        category: 'geometry',
      });
    }
  }

  return {
    get assetId() {
      return entry.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    get stats() {
      return {
        primitiveCount: object3D.primitiveCount,
        quadCount: object3D.quadCount,
        vertexCount: object3D.vertexCount,
        lod1PrimitiveCount: object3D.lod1.primitiveCount,
        lod1VertexCount: object3D.lod1.vertexCount,
        drawCalls: entry.budget.declaredDrawCalls,
        floatingVoxelCount: bfsCheck ? bfsCheck.floatingVoxelCount : 0,
      };
    },
    animate(animState = 'idle', elapsed = 0, dt = 0.016) {
      if (isDisposed || !isCreature) return object3D;
      return animateArticulatedGolemRig(object3D, animState, elapsed, dt);
    },
    dispose() {
      releaseBuffers();
    },
  };
}
