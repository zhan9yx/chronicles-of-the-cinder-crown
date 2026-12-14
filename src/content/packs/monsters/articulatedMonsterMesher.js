/**
 * @file src/content/packs/monsters/articulatedMonsterMesher.js
 * Pure-JS lazy articulated greedy micro-voxel mesher and procedural multi-joint
 * rig animator for Track C monsters and bosses (`pack_c2_monsters_isekai_ecology`).
 *
 * Guarantees:
 * - Zero top-level mesh creation and zero external Three.js runtime dependency.
 * - 100% stepped micro-voxel boxes and 6-axis 2D greedy quad merging per joint.
 * - Grounded feet/base contact plane at y = 0 around pivot (0, 0, 0).
 * - Multi-joint hierarchy (torso, head, limbs, wings, tail) + deterministic animateRigFn.
 */

export const MONSTER_SHARED_MATERIAL_KEYS = Object.freeze([
  'voxel_creature_matte_skin',
  'voxel_creature_emissive_core',
]);

export const TINT_CHANNEL_CODES = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

function cleanZero(n) {
  const rounded = Math.round(n * 1e6) / 1e6;
  return rounded === 0 ? 0 : rounded;
}

function modulateHexColor(hex, factor = 1) {
  if (factor === 1) return hex >>> 0;
  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

/**
 * Computes exact model-space AABB bounds in meters from stepped micro-voxel box tuples:
 * [gx, gy, gz, sx, sy, sz, colorHex, tintChannel, jointId, keepInLod1]
 */
export function computeMonsterSteppedBounds(boxes, voxelSizeMeters) {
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

export function deriveMonsterLod1Boxes(boxes) {
  const out = [];
  for (let i = 0; i < boxes.length; i += 1) {
    const box = boxes[i];
    const keepInLod1 = box[9] !== false;
    if (keepInLod1 || box[1] === 0) {
      out.push(box);
    }
  }
  if (out.length >= boxes.length && boxes.length > 6) {
    return boxes.slice(0, Math.max(6, Math.floor(boxes.length * 0.7)));
  }
  return out;
}

/**
 * Runs 6-axis 2D greedy quad merging on a set of stepped micro-voxel boxes,
 * optionally offsetting vertex coordinates by localPivotMeters for joint-local articulation.
 */
export function buildGreedyVoxelMeshFromBoxes(boxes, voxelSizeMeters, options = {}) {
  const pivotOffset = options.pivotOffset || { x: 0, y: 0, z: 0 };
  const colorFactor = typeof options.colorFactor === 'number' ? options.colorFactor : 1;

  if (!Array.isArray(boxes) || boxes.length === 0) {
    return {
      primitiveCount: 0,
      quadCount: 0,
      vertexCount: 0,
      triangleCount: 0,
      indexCount: 0,
      bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
      attributes: {
        position: new Float32Array(0),
        normal: new Float32Array(0),
        color: new Float32Array(0),
        uv: new Float32Array(0),
        tintChannel: new Uint8Array(0),
      },
      indices: new Uint32Array(0),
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
    const modHex = modulateHexColor(rawHex, colorFactor);
    const tintCode = TINT_CHANNEL_CODES[tintName] ?? 0;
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
        while (u + w < width && mask[v * width + u + w] === token) {
          w += 1;
        }
        let h = 1;
        let canGrow = true;
        while (v + h < height && canGrow) {
          const rowOffset = (v + h) * width;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowOffset + u + k] !== token) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) h += 1;
        }
        emitRect(u, v, w, h, token);
        for (let dv = 0; dv < h; dv += 1) {
          const rowOffset = (v + dv) * width;
          for (let du = 0; du < w; du += 1) {
            mask[rowOffset + u + du] = 0;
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
 * Builds an articulated multi-joint micro-voxel creature rig from a monster sculpt spec.
 * Each joint gets its own greedy-merged mesh centered on its anatomical hinge pivot,
 * while whole-creature LOD0 and LOD1 greedy meshes provide single/dual-batch fast paths.
 */
export function buildArticulatedMonsterRig(spec, options = {}) {
  const vs = Number(options.voxelSizeMeters ?? spec.voxelSizeMeters);
  const variantSeed = Number(options.variantSeed ?? 0);
  const colorFactor = options.prosperityState === 'ruined' ? 0.85 : 1;

  const boxesByJoint = new Map();
  for (let i = 0; i < spec.boxes.length; i += 1) {
    const box = spec.boxes[i];
    const jointId = box[8] || 'torso';
    if (!boxesByJoint.has(jointId)) {
      boxesByJoint.set(jointId, []);
    }
    boxesByJoint.get(jointId).push(box);
  }

  const joints = {};
  const children = [];
  let totalJointVertices = 0;
  let totalJointQuads = 0;

  for (const [jointId, jointBoxes] of boxesByJoint.entries()) {
    const jDef = (spec.joints && spec.joints[jointId]) || {
      parent: jointId === 'torso' ? 'root' : 'torso',
      pivotGrid: [0, 0, 0],
    };
    const [pgx, pgy, pgz] = jDef.pivotGrid || [0, 0, 0];
    const bindPosition = {
      x: cleanZero(pgx * vs),
      y: cleanZero(pgy * vs),
      z: cleanZero(pgz * vs),
    };

    const jointMesh = buildGreedyVoxelMeshFromBoxes(jointBoxes, vs, {
      pivotOffset: bindPosition,
      colorFactor,
    });
    totalJointVertices += jointMesh.vertexCount;
    totalJointQuads += jointMesh.quadCount;

    const jointNode = {
      name: `${spec.id}_${jointId}`,
      jointId,
      parentJointId: jDef.parent || 'root',
      bindPosition: { ...bindPosition },
      position: { ...bindPosition },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      primitiveCount: jointBoxes.length,
      mesh: jointMesh,
    };
    joints[jointId] = jointNode;
    children.push(jointNode);
  }

  const lod0 = buildGreedyVoxelMeshFromBoxes(spec.boxes, vs, { colorFactor });
  const lod1Boxes = deriveMonsterLod1Boxes(spec.boxes);
  const lod1 = buildGreedyVoxelMeshFromBoxes(lod1Boxes, vs, { colorFactor });

  return {
    name: spec.id,
    assetId: spec.id,
    kind: 'ArticulatedMicroVoxelCreatureRig',
    isArticulatedMicroVoxelRig: true,
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow: true,
    receiveShadow: true,
    drawCalls: spec.declaredDrawCalls ?? 2,
    materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
    materials: options.materials || null,
    variantSeed,
    bounds: lod0.bounds,
    primitiveCount: spec.boxes.length,
    quadCount: lod0.quadCount,
    vertexCount: lod0.vertexCount,
    indexCount: lod0.indexCount,
    articulatedJointVertexCount: totalJointVertices,
    articulatedJointQuadCount: totalJointQuads,
    joints,
    children,
    sockets: Array.isArray(spec.sockets) ? spec.sockets.map((s) => ({ ...s })) : [],
    animState: 'idle',
    animTime: 0,
    lod0: {
      level: 0,
      switchDistanceM: 0,
      ...lod0,
    },
    lod1: {
      level: 1,
      switchDistanceM: spec.lod1SwitchDistanceM ?? 34,
      ...lod1,
    },
  };
}

/**
 * Procedural multi-joint skeletal animation driver covering all 7 rig categories
 * ('biped', 'quadruped', 'arachnid', 'floating', 'avian', 'aquatic', 'colossus')
 * and canonical combat/locomotion states ('idle', 'walk', 'attack', 'stagger', 'defeat').
 */
export function animateArticulatedMonsterRig(rigGroup, animState = 'idle', elapsed = 0, dt = 0.016) {
  if (!rigGroup || typeof rigGroup !== 'object' || !rigGroup.joints) return rigGroup;

  const t = Number(elapsed) || 0;
  const stepDt = Number(dt) || 0.016;
  rigGroup.animState = animState;
  rigGroup.animTime = cleanZero(t + stepDt);

  const joints = rigGroup.joints;
  for (const j of Object.values(joints)) {
    j.position.x = j.bindPosition.x;
    j.position.y = j.bindPosition.y;
    j.position.z = j.bindPosition.z;
    j.rotation.x = 0;
    j.rotation.y = 0;
    j.rotation.z = 0;
    j.scale.x = 1;
    j.scale.y = 1;
    j.scale.z = 1;
  }

  const cat = rigGroup.rigCategory || 'biped';
  const torso = joints.torso;
  const head = joints.head;
  const armL = joints.armL;
  const armR = joints.armR;
  const legL = joints.legL;
  const legR = joints.legR;
  const wingL = joints.wingL;
  const wingR = joints.wingR;
  const tail = joints.tail;
  const neckAux = joints.neckAux;

  if (animState === 'defeat') {
    if (torso) {
      torso.rotation.x = 1.25;
      torso.position.y = cleanZero(Math.max(0, torso.bindPosition.y * 0.35));
    }
    if (head) head.rotation.x = 0.45;
    if (armL) armL.rotation.z = 0.65;
    if (armR) armR.rotation.z = -0.65;
    return rigGroup;
  }

  if (animState === 'stagger') {
    const recoil = Math.sin(t * 14) * 0.24;
    if (torso) torso.rotation.x = -0.28 + recoil * 0.5;
    if (head) head.rotation.x = -0.35;
    if (armL) armL.rotation.z = 0.38;
    if (armR) armR.rotation.z = -0.38;
    return rigGroup;
  }

  const speed = animState === 'walk' ? 6.0 : animState === 'attack' ? 9.0 : 2.2;
  const wave = Math.sin(t * speed);
  const cosWave = Math.cos(t * speed);

  if (cat === 'floating') {
    const pulse = Math.sin(t * 3.2);
    if (torso) {
      torso.scale.x = cleanZero(1 + pulse * 0.06);
      torso.scale.y = cleanZero(1 - pulse * 0.05);
      torso.scale.z = cleanZero(1 + pulse * 0.06);
    }
    if (head) {
      head.position.y = cleanZero(head.bindPosition.y + pulse * 0.05);
      head.rotation.y = cleanZero(t * 0.8);
    }
    if (armL) armL.rotation.z = cleanZero(0.25 + wave * 0.35);
    if (armR) armR.rotation.z = cleanZero(-0.25 - wave * 0.35);
    return rigGroup;
  }

  if (cat === 'avian') {
    const flapAmp = animState === 'attack' ? 0.72 : animState === 'walk' ? 0.42 : 0.16;
    if (wingL) wingL.rotation.z = cleanZero(Math.abs(wave) * flapAmp);
    if (wingR) wingR.rotation.z = cleanZero(-Math.abs(wave) * flapAmp);
    if (legL && animState === 'walk') legL.rotation.x = cleanZero(wave * 0.45);
    if (legR && animState === 'walk') legR.rotation.x = cleanZero(-wave * 0.45);
    if (head) head.rotation.x = cleanZero(animState === 'attack' ? 0.48 * Math.abs(wave) : cosWave * 0.12);
    if (tail) tail.rotation.x = cleanZero(wave * 0.18);
    return rigGroup;
  }

  if (cat === 'arachnid') {
    const scuttle = animState === 'walk' ? 0.38 : 0.08;
    if (legL) legL.rotation.z = cleanZero(wave * scuttle);
    if (legR) legR.rotation.z = cleanZero(-wave * scuttle);
    if (head) {
      // Hinged mimic chest lid opens wide during attack
      head.rotation.x = cleanZero(animState === 'attack' ? -0.75 * Math.abs(wave) : -0.08 * Math.abs(wave));
    }
    if (armL) armL.rotation.y = cleanZero(animState === 'attack' ? wave * 0.52 : wave * 0.15);
    if (armR) armR.rotation.y = cleanZero(animState === 'attack' ? -wave * 0.52 : -wave * 0.15);
    return rigGroup;
  }

  if (cat === 'aquatic') {
    const slither = animState === 'walk' ? 0.36 : animState === 'attack' ? 0.52 : 0.2;
    if (torso) torso.rotation.y = cleanZero(wave * slither * 0.4);
    if (head) {
      head.rotation.x = cleanZero(animState === 'attack' ? 0.55 * Math.abs(wave) : cosWave * 0.14);
      head.rotation.y = cleanZero(-wave * slither * 0.5);
    }
    if (armL) armL.rotation.y = cleanZero(wave * slither);
    if (armR) armR.rotation.y = cleanZero(-cosWave * slither);
    if (tail) tail.rotation.y = cleanZero(-wave * slither * 0.85);
    return rigGroup;
  }

  if (cat === 'quadruped') {
    const stride = animState === 'walk' ? 0.44 : animState === 'attack' ? 0.56 : 0.06;
    if (armL) armL.rotation.x = cleanZero(wave * stride);
    if (legR) legR.rotation.x = cleanZero(wave * stride);
    if (armR) armR.rotation.x = cleanZero(-wave * stride);
    if (legL) legL.rotation.x = cleanZero(-wave * stride);
    if (head) head.rotation.x = cleanZero(animState === 'attack' ? 0.45 * Math.abs(wave) : cosWave * 0.1);
    if (neckAux) neckAux.rotation.y = cleanZero(wave * 0.28);
    if (wingL) wingL.rotation.z = cleanZero(Math.abs(cosWave) * (animState === 'attack' ? 0.55 : 0.15));
    if (wingR) wingR.rotation.z = cleanZero(-Math.abs(cosWave) * (animState === 'attack' ? 0.55 : 0.15));
    if (tail) tail.rotation.y = cleanZero(cosWave * 0.32);
    return rigGroup;
  }

  // 'biped' and 'colossus'
  const heavyScale = cat === 'colossus' ? 0.72 : 1.0;
  const walkSwing = (animState === 'walk' ? 0.48 : 0.06) * heavyScale;
  if (legL) legL.rotation.x = cleanZero(wave * walkSwing);
  if (legR) legR.rotation.x = cleanZero(-wave * walkSwing);

  if (animState === 'attack') {
    if (armR) armR.rotation.x = cleanZero(-1.05 * Math.abs(wave));
    if (armL) armL.rotation.x = cleanZero(-0.45 * Math.abs(cosWave));
    if (torso) torso.rotation.y = cleanZero(wave * 0.22 * heavyScale);
  } else {
    if (armL) armL.rotation.x = cleanZero(-wave * walkSwing * 0.85);
    if (armR) armR.rotation.x = cleanZero(wave * walkSwing * 0.85);
    if (torso) torso.position.y = cleanZero(torso.bindPosition.y + Math.abs(wave) * 0.02);
  }

  if (head) head.rotation.y = cleanZero(cosWave * 0.1 * heavyScale);
  if (wingL) wingL.rotation.y = cleanZero(Math.abs(wave) * 0.2);
  if (wingR) wingR.rotation.y = cleanZero(-Math.abs(wave) * 0.2);
  if (tail) tail.rotation.y = cleanZero(wave * 0.24);

  return rigGroup;
}

/**
 * Lazily constructs a pure-JS BuiltAssetHandle for a monster or boss entry,
 * wiring ResourceScope cleanup and explicit idempotent disposal.
 */
export function buildLazyMonsterVisualHandle(entry, spec, ctx = {}) {
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const rigGroup = buildArticulatedMonsterRig(spec, {
    voxelSizeMeters: entry.budget.voxelSizeMeters,
    variantSeed,
    prosperityState,
    materials: ctx?.sharedMaterials || null,
  });

  rigGroup.userData = {
    assetId: entry.id,
    category: entry.category,
    domain: entry.domain,
    baseClass: entry.baseClass,
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    polityId,
    prosperityState,
    variantSeed,
  };

  let isDisposed = false;
  let cancelScopeHook = null;

  function releaseRigBuffers() {
    if (isDisposed) return;
    isDisposed = true;
    if (cancelScopeHook) {
      const unsub = cancelScopeHook;
      cancelScopeHook = null;
      unsub();
    }
    if (rigGroup.lod0) {
      rigGroup.lod0.attributes = null;
      rigGroup.lod0.indices = null;
    }
    if (rigGroup.lod1) {
      rigGroup.lod1.attributes = null;
      rigGroup.lod1.indices = null;
    }
    if (rigGroup.joints) {
      for (const jointNode of Object.values(rigGroup.joints)) {
        if (jointNode.mesh) {
          jointNode.mesh.attributes = null;
          jointNode.mesh.indices = null;
        }
      }
    }
  }

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.onDispose === 'function') {
      cancelScopeHook = ctx.scope.onDispose(() => {
        cancelScopeHook = null;
        releaseRigBuffers();
      });
    } else if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(releaseRigBuffers, {
        id: `monster_visual_${entry.id}_${variantSeed}`,
        category: 'geometry',
      });
    }
  }

  return {
    get assetId() {
      return entry.id;
    },
    get object3D() {
      return rigGroup;
    },
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return rigGroup.bounds;
    },
    get stats() {
      return {
        primitiveCount: rigGroup.primitiveCount,
        quadCount: rigGroup.quadCount,
        vertexCount: rigGroup.vertexCount,
        articulatedJointVertexCount: rigGroup.articulatedJointVertexCount,
        lod1PrimitiveCount: rigGroup.lod1.primitiveCount,
        lod1VertexCount: rigGroup.lod1.vertexCount,
        jointCount: rigGroup.children.length,
        drawCalls: rigGroup.drawCalls,
      };
    },
    animate(animState = 'idle', elapsed = 0, dt = 0.016) {
      if (isDisposed) return rigGroup;
      return animateArticulatedMonsterRig(rigGroup, animState, elapsed, dt);
    },
    dispose() {
      releaseRigBuffers();
    },
  };
}
