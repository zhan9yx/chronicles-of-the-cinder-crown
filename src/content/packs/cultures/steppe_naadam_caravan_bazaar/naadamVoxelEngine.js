/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/naadamVoxelEngine.js
 * V2 Sculpted Micro-Voxel Engine & 26-Neighbor Baked Vertex AO Adapter for Track C C4-05
 * (`pack_c4_culture_steppe_naadam_caravan_bazaar`, domain: `cultures`).
 *
 * Powered by `src/core/VoxelCraftKernel.js`:
 * - Relative imports strictly restricted to VoxelCraftKernel.js and PolymorphicBaseClasses.js.
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero raw affinity number leaks.
 * - Zero smooth Three.js primitives (100% discrete stepped micro-voxel quads with Baked Vertex AO).
 * - Zero top-level Three.js instantiations.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  ArchitecturalBuildingBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../../registry/PolymorphicBaseClasses.js';

export { lerpColorHex, shadeColorHex };

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

const SOLID_BIT = 0x10000000;

export const NAADAM_PALETTE = Object.freeze({
  stoneBaseA: 0x6c6052,
  stoneBaseB: 0x574c40,
  stoneTrim: 0x8a7b68,
  earthFloorA: 0x7c6d5a,
  earthFloorB: 0x695b4a,
  birchWhite: 0xded1be,
  birchCarved: 0xc4b093,
  redPine: 0x82462a,
  cedarDark: 0x543823,
  feltCream: 0xe8dfd2,
  feltWarm: 0xd3c6b4,
  feltShadow: 0xb8aa97,
  madderRed: 0x91342b,
  safflowerOrange: 0xc45b33,
  steppeOchre: 0xc9953e,
  tengriSkySilk: 0x3b6e8c,
  turquoiseGem: 0x368782,
  gildedGold: 0xd6a646,
  agedBrass: 0xa67c3c,
  sterlingSilver: 0xd6dee8,
  darkIron: 0x414650,
  oxhideBrown: 0x613f2a,
  hornBlack: 0x2b2623,
  curdIvory: 0xf2ebdd,
  boortsogGold: 0xb87632,
  milkTeaCream: 0xd9b382,
  camelWoolMain: 0x9c7147,
  camelWoolRuff: 0x6e4b2c,
  camelWoolLight: 0xb88c5e,
  camelHoof: 0x3b342f,
  hearthGlow: 0xffb84d,
  emberGlow: 0xff621a,
  mossSteppe: 0x626e46,
  charredWood: 0x231c17,
  rubbleStone: 0x5c5247,
});

function round6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

function round3(n) {
  const v = Math.round(Number(n) * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
}

export function hashNaadam3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function parseDyeHex(rawHex, fallbackHex) {
  if (typeof rawHex === 'number' && Number.isFinite(rawHex)) {
    return (Math.trunc(rawHex) & 0xffffff) >>> 0;
  }
  if (typeof rawHex === 'string') {
    const clean = rawHex.trim().replace(/^#/, '').replace(/^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return (Number.parseInt(clean, 16) & 0xffffff) >>> 0;
    }
  }
  return (Number(fallbackHex) & 0xffffff) >>> 0;
}

export function scaleRgbHex(hex, factor) {
  const r = Math.max(3, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(3, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(3, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export function eulerToUnitQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);

  const qx = sx * cy * cz + cx * sy * sz;
  const qy = cx * sy * cz - sx * cy * sz;
  const qz = cx * cy * sz + sx * sy * cz;
  const qw = cx * cy * cz - sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;

  return Object.freeze({
    x: round6(qx / len),
    y: round6(qy / len),
    z: round6(qz / len),
    w: round6(qw / len),
  });
}

export function composeMat4Tuple(pos, quat, scale = { x: 1, y: 1, z: 1 }) {
  const { x, y, z, w } = quat;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;

  return Object.freeze([
    round6((1 - (yy + zz)) * scale.x),
    round6((xy + wz) * scale.x),
    round6((xz - wy) * scale.x),
    0,
    round6((xy - wz) * scale.y),
    round6((1 - (xx + zz)) * scale.y),
    round6((yz + wx) * scale.y),
    0,
    round6((xz + wy) * scale.z),
    round6((yz - wx) * scale.z),
    round6((1 - (xx + yy)) * scale.z),
    0,
    round6(pos.x),
    round6(pos.y),
    round6(pos.z),
    1,
  ]);
}

export function createSocketTransform(socketId, parentBoneId, pos = { x: 0, y: 0, z: 0 }, eulerRad = [0, 0, 0]) {
  const position = Object.freeze({
    x: round3(pos.x ?? 0),
    y: round3(pos.y ?? 0),
    z: round3(pos.z ?? 0),
  });
  const rotation = eulerToUnitQuat(eulerRad[0] ?? 0, eulerRad[1] ?? 0, eulerRad[2] ?? 0);
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix: composeMat4Tuple(position, rotation, scale),
  });
}

export function createInteractionSocket(
  entityId,
  roleKey,
  actionId,
  contactPos,
  approachDelta = { x: 0, y: 0, z: 0.75 },
  yawRad = 3.141593,
  floorId = 0,
  actorAnchor = 'feet'
) {
  const approachPos = {
    x: contactPos.x + (approachDelta.x ?? 0),
    y: contactPos.y + (approachDelta.y ?? 0),
    z: contactPos.z + (approachDelta.z ?? 0),
  };
  const exitPos = {
    x: contactPos.x + (approachDelta.x ?? 0) * 1.35,
    y: contactPos.y + (approachDelta.y ?? 0),
    z: contactPos.z + (approachDelta.z ?? 0) * 1.35,
  };
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId,
    actionId,
    approachLocal: createSocketTransform(`${entityId}_${roleKey}_approach`, 'root', approachPos, [0, yawRad, 0]),
    contactLocal: createSocketTransform(`${entityId}_${roleKey}_contact`, 'root', contactPos, [0, yawRad, 0]),
    exitLocal: createSocketTransform(`${entityId}_${roleKey}_exit`, 'root', exitPos, [0, yawRad, 0]),
    actorAnchor,
    approachRadius: 1.15,
    facingTolerance: 0.65,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function makeAabbCollider(id, ownerId, min, max, options = {}) {
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: options.layerMask ?? 1,
    isTrigger: Boolean(options.isTrigger ?? false),
    ownerId,
    floorId: options.floorId ?? 0,
    revision: 1,
    tag: options.tag || 'solid_body',
    bounds: Object.freeze({
      min: Object.freeze({ x: round3(min.x), y: round3(min.y), z: round3(min.z) }),
      max: Object.freeze({ x: round3(max.x), y: round3(max.y), z: round3(max.z) }),
    }),
  });
}

/**
 * V2 Sculpted Naadam Voxel Volume retaining `this.data` stride compatibility with
 * `countUnsupportedFloatingVoxels` and `ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels`,
 * while exposing VoxelCraftKernel organic & architectural sculpting primitives.
 */
export class NaadamVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.05, foundationVoxels = 0) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(4, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = foundationVoxels | 0;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MATTE) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return;
    const idx = ix + iz * this.strideZ + iy * this.strideY;
    if (!colorOrZero) {
      this.data[idx] = 0;
      return;
    }
    this.data[idx] = (SOLID_BIT | ((matChannel & 0x3) << 24) | (colorOrZero & 0xffffff)) >>> 0;
  }

  clear(vx, vy, vz) {
    this.set(vx, vy, vz, 0);
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.box(x0, y0, z0, x1, y1, z1, 0);
  }

  get(vx, vy, vz) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return 0;
    return this.data[ix + iz * this.strideZ + iy * this.strideY];
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const isFn = typeof colorOrFn === 'function';
    const packedConst =
      !isFn && colorOrFn
        ? ((SOLID_BIT | ((matChannel & 0x3) << 24) | (colorOrFn & 0xffffff)) >>> 0)
        : 0;

    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = ax0 + vz * this.strideZ + yOff;
        for (let vx = ax0; vx <= ax1; vx += 1, idx += 1) {
          if (isFn) {
            const col = colorOrFn(vx, vy, vz);
            this.data[idx] = col
              ? ((SOLID_BIT | ((matChannel & 0x3) << 24) | (col & 0xffffff)) >>> 0)
              : 0;
          } else {
            this.data[idx] = packedConst;
          }
        }
      }
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, matChannel = MAT_MATTE) {
    const arx = Math.max(0.5, rx);
    const ary = Math.max(0.5, ry);
    const arz = Math.max(0.5, rz);
    const x0 = Math.max(0, Math.floor(cx - arx));
    const x1 = Math.min(this.sx - 1, Math.ceil(cx + arx));
    const y0 = Math.max(0, Math.floor(cy - ary));
    const y1 = Math.min(this.sy - 1, Math.ceil(cy + ary));
    const z0 = Math.max(0, Math.floor(cz - arz));
    const z1 = Math.min(this.sz - 1, Math.ceil(cz + arz));
    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - cy) / ary;
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - cz) / arz;
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - cx) / arx;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            this.set(x, y, z, colorHex, matChannel);
          }
        }
      }
    }
  }

  sculptTaperedSpine(points, options = {}) {
    if (!Array.isArray(points) || points.length < 2) return;
    const matChannel = options.matChannel ?? MAT_MATTE;
    const stepsPerSeg = Math.max(4, Math.min(24, Math.trunc(options.stepsPerSeg ?? 8)));
    const defaultColor = options.color ?? 0x9aa4b0;
    for (let seg = 0; seg < points.length - 1; seg += 1) {
      const a = points[seg];
      const b = points[seg + 1];
      for (let s = 0; s <= stepsPerSeg; s += 1) {
        const t = s / stepsPerSeg;
        const cx = a.x + (b.x - a.x) * t;
        const cy = a.y + (b.y - a.y) * t;
        const cz = a.z + (b.z - a.z) * t;
        const rx = Math.max(0.55, (a.rx ?? 1.2) + ((b.rx ?? 1.2) - (a.rx ?? 1.2)) * t);
        const ry = Math.max(0.55, (a.ry ?? rx) + ((b.ry ?? rx) - (a.ry ?? rx)) * t);
        const rz = Math.max(0.55, (a.rz ?? rx) + ((b.rz ?? rx) - (a.rz ?? rx)) * t);
        const col = a.color ?? b.color ?? defaultColor;
        this.ellipsoid(cx, cy, cz, rx, ry, rz, col, matChannel);
      }
    }
  }

  sculptThinMembrane(pA, pB, pC, options = {}) {
    const color = options.color ?? 0xd6a646;
    const edgeColor = options.edgeColor ?? color;
    const matChannel = options.matChannel ?? MAT_MATTE;
    const steps = Math.max(8, Math.min(48, Math.trunc(options.steps ?? 16)));
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      for (let j = 0; j <= steps - i; j += 1) {
        const v = j / steps;
        const w = 1 - u - v;
        if (w < 0) continue;
        const x = pA.x * w + pB.x * u + pC.x * v;
        const y = pA.y * w + pB.y * u + pC.y * v;
        const z = pA.z * w + pB.z * u + pC.z * v;
        const isEdge = u < 0.1 || v < 0.1 || w < 0.1;
        this.set(x, y, z, isEdge ? edgeColor : color, matChannel);
      }
    }
  }

  sculptPitchedGableRoof({
    x0,
    x1,
    yBase,
    z0,
    z1,
    overhang = 2,
    pitchSlope = 0.56,
    ridgeAlongZ = true,
    shinglePrimary = 0x543823,
    shingleSecondary = 0x543823,
    trimColor = 0xd6a646,
    gableFillColor = 0xded1be,
    roofMat = MAT_MATTE,
    wallMat = MAT_MATTE,
    trimMat = MAT_MATTE,
  }) {
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    const span = ridgeAlongZ ? (maxX - minX) : (maxZ - minZ);
    const halfSpan = Math.ceil(span / 2);
    const totalRise = Math.max(3, Math.round((halfSpan + overhang) * pitchSlope));

    for (let step = 0; step <= totalRise; step += 1) {
      const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
      const y = yBase + step;
      if (y >= this.sy) break;
      const shingleCol = step % 2 === 0 ? shinglePrimary : shingleSecondary;
      if (ridgeAlongZ) {
        const lx = minX - overhang + inset;
        const rx = maxX + overhang - inset;
        if (lx > rx) break;
        if (lx + 1 <= rx - 1 && inset >= overhang) {
          this.box(Math.max(minX, lx + 1), y, minZ, Math.min(maxX, rx - 1), y, maxZ, gableFillColor, wallMat);
        }
        const ez0 = minZ - overhang;
        const ez1 = maxZ + overhang;
        for (let z = ez0; z <= ez1; z += 1) {
          const isBarge = z === ez0 || z === ez1;
          const col = isBarge ? trimColor : shingleCol;
          const mat = isBarge ? trimMat : roofMat;
          this.set(lx, y, z, col, mat);
          this.set(rx, y, z, col, mat);
          if (lx + 1 <= rx) this.set(lx + 1, y, z, shingleCol, roofMat);
          if (rx - 1 >= lx) this.set(rx - 1, y, z, shingleCol, roofMat);
        }
        if (rx - lx <= 2) {
          this.box(lx, y, ez0, rx, y, ez1, trimColor, trimMat);
          break;
        }
      } else {
        const lz = minZ - overhang + inset;
        const rz = maxZ + overhang - inset;
        if (lz > rz) break;
        if (lz + 1 <= rz - 1 && inset >= overhang) {
          this.box(minX, y, Math.max(minZ, lz + 1), maxX, y, Math.min(maxZ, rz - 1), gableFillColor, wallMat);
        }
        const ex0 = minX - overhang;
        const ex1 = maxX + overhang;
        for (let x = ex0; x <= ex1; x += 1) {
          const isBarge = x === ex0 || x === ex1;
          const col = isBarge ? trimColor : shingleCol;
          const mat = isBarge ? trimMat : roofMat;
          this.set(x, y, lz, col, mat);
          this.set(x, y, rz, col, mat);
          if (lz + 1 <= rz) this.set(x, y, lz + 1, shingleCol, roofMat);
          if (rz - 1 >= lz) this.set(x, y, rz - 1, shingleCol, roofMat);
        }
        if (rz - lz <= 2) {
          this.box(ex0, y, lz, ex1, y, rz, trimColor, trimMat);
          break;
        }
      }
    }
  }

  sculptRecessedWindow({
    axis = 'z',
    sign = 1,
    wallCoord,
    uCenter,
    yBottom,
    width = 5,
    height = 7,
    frameColor = 0x543823,
    glassColor = 0xffb84d,
    shutterColor = 0x91342b,
    frameMat = MAT_MATTE,
    glassMat = MAT_EMISSIVE,
  }) {
    const halfW = Math.floor(width / 2);
    const u0 = uCenter - halfW;
    const u1 = u0 + width - 1;
    const y0 = yBottom;
    const y1 = yBottom + height - 1;
    const place = (u, y, depthOffset, col, mat) => {
      const wCoord = wallCoord + depthOffset * sign;
      if (axis === 'z') this.set(u, y, wCoord, col, mat);
      else this.set(wCoord, y, u, col, mat);
    };
    const carve = (u, y, depthOffset) => {
      const wCoord = wallCoord + depthOffset * sign;
      if (axis === 'z') this.clear(u, y, wCoord);
      else this.clear(wCoord, y, u);
    };
    for (let y = y0; y <= y1; y += 1) {
      for (let u = u0; u <= u1; u += 1) {
        carve(u, y, 0);
        const isMullion = u === uCenter || y === Math.floor((y0 + y1) / 2);
        place(u, y, -1, isMullion ? frameColor : glassColor, isMullion ? frameMat : glassMat);
      }
    }
    for (let u = u0 - 1; u <= u1 + 1; u += 1) {
      place(u, y1 + 1, 1, frameColor, frameMat);
      place(u, y0 - 1, 1, frameColor, frameMat);
    }
    if (shutterColor !== null) {
      for (let y = y0; y <= y1; y += 1) {
        place(u0 - 1, y, 1, shutterColor, frameMat);
        place(u1 + 1, y, 1, shutterColor, frameMat);
      }
    }
  }

  octagonalWall(cx, cz, y0, y1, rx, rz, wallThick, colorOrFn, matChannel = MAT_MATTE) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const irx = Math.max(0, arx - wallThick);
    const irz = Math.max(0, arz - wallThick);
    const qStep = arx >= 8 ? 3 : arx >= 5 ? 2 : 1;
    const outerCut = Math.round((Math.floor(arx / qStep) + Math.floor(arz / qStep)) * 0.75);
    const innerCut = Math.round((Math.floor(irx / qStep) + Math.floor(irz / qStep)) * 0.75);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = y0; vy <= y1; vy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          if (Math.floor(adx / qStep) + Math.floor(adz / qStep) > outerCut) continue;
          const inside =
            wallThick > 0 &&
            irx > 0 &&
            irz > 0 &&
            adx <= irx &&
            adz <= irz &&
            Math.floor(adx / qStep) + Math.floor(adz / qStep) <= innerCut;
          if (inside) {
            this.set(cx + dx, vy, cz + dz, 0);
          } else {
            const col = isFn ? colorOrFn(cx + dx, vy, cz + dz, dx, dz) : colorOrFn;
            this.set(cx + dx, vy, cz + dz, col, matChannel);
          }
        }
      }
    }
  }

  countSolidVoxels() {
    let count = 0;
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] !== 0) count += 1;
    }
    return count;
  }
}

export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundLimit = sx * sz;
  for (let idx = 0; idx < groundLimit; idx += 1) {
    if (data[idx] !== 0) {
      visited[idx] = 1;
      queue[tail] = idx;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) floating += 1;
  }
  return floating;
}

/**
 * Stamps a clean stepped octagonal felt ger dome (`stepped_octagonal_ger_roof`) with carved
 * birch crown (`toono`), colorful Naadam wool girth straps, and gilded crest finial.
 * Filled interior dome core eliminates hidden underside stair triangles while Baked Vertex AO
 * accentuates every exterior octagonal step!
 */
export function stampSteppedOctagonalGerRoof(vol, cx, cz, baseVy, radiusV, heightV, p, options = {}) {
  const rBase = Math.max(4, radiusV | 0);
  const hSteps = Math.max(5, heightV | 0);
  const accentBand = options.accentBandHex || p.madderRed;
  const tiers = Math.max(4, Math.ceil(hSteps / 2));

  for (let ti = 0; ti <= tiers; ti += 1) {
    const t = ti / tiers;
    const curR = Math.max(3, Math.round(rBase * (1 - Math.pow(t, 1.15))));
    const qStep = curR >= 8 ? 3 : 2;
    const outerCut = Math.round((Math.floor(curR / qStep) * 2) * 0.75);
    const vy0 = baseVy + ti * 2;
    const vy1 = Math.min(baseVy + hSteps, vy0 + 1);
    const col = ti === tiers
      ? p.cedarDark
      : ti === 0
        ? accentBand
        : ti === Math.floor(tiers * 0.5)
          ? p.tengriSkySilk
          : p.feltCream;

    for (let vy = vy0; vy <= vy1; vy += 1) {
      for (let dz = -curR; dz <= curR; dz += 1) {
        for (let dx = -curR; dx <= curR; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          if (Math.floor(adx / qStep) + Math.floor(adz / qStep) > outerCut) continue;
          vol.set(cx + dx, vy, cz + dz, col, MAT_MATTE);
        }
      }
    }
  }

  const apexVy = baseVy + hSteps + 1;
  vol.box(cx - 2, apexVy, cz - 2, cx + 2, apexVy + 1, cz + 2, p.gildedGold, MAT_METAL);
  vol.box(cx, apexVy + 1, cz, cx, apexVy + 5, cz, p.gildedGold, MAT_METAL);
  if (options.wingFinial) {
    vol.box(cx - 3, apexVy + 3, cz, cx + 3, apexVy + 4, cz, p.gildedGold, MAT_METAL);
  }
  return apexVy + 5;
}

export function applyNaadamBuildingProsperity(vol, metaSpec, p, prosperityState, variantSeed = 0) {
  const state = normalizeProsperityState(prosperityState);
  const { x0, x1, z0, z1, wallTopVy } = metaSpec;
  const bVy = vol.foundationVoxels;
  const seed = Number(variantSeed) || 0;

  if (state === PROSPERITY_STATES.PROSPEROUS) {
    for (const px of [x0 + 4, x1 - 4]) {
      if (px >= 1 && px < vol.sx - 1 && z1 + 2 < vol.sz) {
        vol.box(px, bVy, z1 + 1, px, wallTopVy + 4, z1 + 1, p.cedarDark);
        vol.set(px, wallTopVy + 5, z1 + 1, p.gildedGold, MAT_METAL);
        vol.box(px, wallTopVy - 3, z1 + 1, px, wallTopVy, z1 + 2, p.tengriSkySilk);
        vol.box(px, wallTopVy - 6, z1 + 1, px, wallTopVy - 4, z1 + 2, p.safflowerOrange);
      }
    }
    ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
    return;
  }

  if (state === PROSPERITY_STATES.FLOURISHING) {
    ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
    return;
  }

  if (state === PROSPERITY_STATES.WEATHERED) {
    for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
      for (let vy = 1; vy <= Math.min(vol.sy - 2, bVy + 8); vy += 1) {
        if (vol.get(cx, vy, cz) !== 0) vol.set(cx, vy, cz, p.mossSteppe);
      }
    }
    vol.box(x0, bVy + 3, z0 + 4, x0, bVy + 7, z0 + 9, p.feltShadow);
    ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
    return;
  }

  // RUINED state: clean upper corner breach + grounded charred rubble (zero per-voxel checkerboard noise!)
  const cornerVx = (seed & 1) === 0 ? x1 - 12 : x0;
  vol.clearBox(cornerVx, wallTopVy - 8, z0, cornerVx + 12, vol.sy - 1, z0 + 12);
  vol.box(
    Math.max(2, cornerVx + 1),
    bVy,
    Math.max(2, z0 + 1),
    Math.min(vol.sx - 3, cornerVx + 7),
    bVy + 3,
    Math.min(vol.sz - 3, z0 + 6),
    p.rubbleStone,
    MAT_MATTE
  );
  ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
}

/**
 * Lazily builds a V2 Sculpted Baked-AO visual handle from a `NaadamVoxelVolume`
 * via `VoxelCraftGrid.meshWithBakedAO`, preserving `dyeable_fabric` vs `hardware_fixed`
 * `subMeshes`, submerged foundation `boundsMinY`, and `ResourceScope` cleanup.
 */
export function buildNaadamVisualHandle(assetId, vol, materialKeys, ctx = {}, extraMeta = {}) {
  const enforceGroundBfs = Boolean(extraMeta.enforceGroundBfs);
  const prunedFloatingVoxels = enforceGroundBfs
    ? ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol)
    : 0;
  const floatingAfterPrune = enforceGroundBfs ? countUnsupportedFloatingVoxels(vol) : 0;
  const solidVoxels = vol.countSolidVoxels();

  const maxSlot = Math.max(1, materialKeys.length);
  const craftGrid = new VoxelCraftGrid(vol.sx, vol.sy, vol.sz, {
    voxelSizeMeters: vol.voxelSize,
    materialKeys: [...materialKeys],
  });

  for (let vy = 0; vy < vol.sy; vy += 1) {
    const yOff = vy * vol.strideY;
    for (let vz = 0; vz < vol.sz; vz += 1) {
      const zOff = yOff + vz * vol.strideZ;
      for (let vx = 0; vx < vol.sx; vx += 1) {
        const raw = vol.data[zOff + vx];
        if (raw === 0) continue;
        const rawMat = (raw >>> 24) & 0x3;
        const slot = Math.min(maxSlot, rawMat + 1);
        const rgb = raw & 0xffffff;
        craftGrid.set(vx, vy, vz, rgb, slot);
      }
    }
  }

  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lodLevel === 2 ? 4 : lodLevel === 1 ? 2 : 1;
  const meshed = craftGrid.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const originY = vol.foundationVoxels > 0 ? -round3(vol.foundationVoxels * vol.voxelSize) : 0;
  if (originY !== 0) {
    for (const buf of meshed.buffers) {
      for (let i = 1; i < buf.positions.length; i += 3) {
        buf.positions[i] = Math.round((buf.positions[i] + originY) * 10000) / 10000;
      }
    }
    meshed.bounds.min.y = Math.round((meshed.bounds.min.y + originY) * 10000) / 10000;
    meshed.bounds.max.y = Math.round((meshed.bounds.max.y + originY) * 10000) / 10000;
  }

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const children = [];
  const subMeshes = [];

  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let bIdx = 0; bIdx < meshed.buffers.length; bIdx += 1) {
    const buf = meshed.buffers[bIdx];
    if (buf.vertexCount === 0) continue;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let pi = 0; pi < buf.positions.length; pi += 3) {
      const px = buf.positions[pi];
      const py = buf.positions[pi + 1];
      const pz = buf.positions[pi + 2];
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;
    }
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;

    const matKey = buf.materialKey;
    const matIdx = Math.max(0, materialKeys.indexOf(matKey));

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geo_${matKey}`,
      primitiveKind: 'greedy_voxel_quads',
      attributes: {
        position: { array: buf.positions, itemSize: 3, count: buf.vertexCount },
        normal: { array: buf.normals, itemSize: 3, count: buf.vertexCount },
        color: { array: buf.colors, itemSize: 3, count: buf.vertexCount },
      },
      index: { array: buf.indices, itemSize: 1, count: buf.indices.length },
      boundingBox: {
        min: { x: bMinX, y: bMinY, z: bMinZ },
        max: { x: bMaxX, y: bMaxY, z: bMaxZ },
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);

    if (scope) {
      retainedHandles.push(
        scope.retain(geometry, {
          kind: 'geometry',
          estimatedGpuBytes:
            buf.positions.byteLength + buf.normals.byteLength + buf.colors.byteLength + buf.indices.byteLength,
        })
      );
    }

    let material = shared && shared[matKey] ? shared[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        vertexColors: true,
        roughness: matIdx === 1 ? 0.35 : 0.8,
        metalness: matIdx === 1 ? 0.85 : 0.05,
        emissiveIntensity: matIdx === 2 ? 0.65 : 0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope) {
        retainedHandles.push(
          scope.retain(material, {
            kind: 'material',
            sharedKey: `${assetId}:${matKey}`,
          })
        );
      }
    }

    const channelRole =
      extraMeta.isGarment && matIdx === 1
        ? 'hardware_fixed'
        : extraMeta.isGarment
          ? 'dyeable_fabric'
          : matKey;

    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${assetId}_${matKey}`,
      materialKey: matKey,
      sharedMaterialKey: matKey,
      channelRole,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });

    subMeshes.push({
      materialKey: matKey,
      channelRole,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: buf.quadCount,
      vertexCount: buf.vertexCount,
      positions: buf.positions,
      normals: buf.normals,
      colors: buf.colors,
      indices: buf.indices,
    });

    totalVertices += buf.vertexCount;
    totalQuads += buf.quadCount;
    drawCalls += 1;
  }

  const voxelStats = {
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    voxelSizeMeters: vol.voxelSize,
    solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: totalVertices,
    quadCount: totalQuads,
    drawCalls,
    boundsMinY: Number.isFinite(minY) ? round3(minY) : 0,
    boundsMaxY: Number.isFinite(maxY) ? round3(maxY) : 0,
  };

  let disposed = false;
  const activeBuffers = [...meshed.buffers];
  const object3D = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: assetId,
    assetId,
    craftTier: 'v2_sculpted',
    domain: 'cultures',
    polityId: 'neutral_steppe_nomad_khanate',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshed.bounds,
    buffers: activeBuffers,
    children,
    stats: meshed.stats,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      voxelSizeMeters: vol.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...materialKeys],
    userData: {
      assetId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      domain: 'cultures',
      polityId: 'neutral_steppe_nomad_khanate',
      ...extraMeta,
      voxelStats,
      stats: meshed.stats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) h.release();
      }
      retainedHandles.length = 0;
      for (const geom of ownedGeometries) {
        if (geom && typeof geom.dispose === 'function') geom.dispose();
      }
      ownedGeometries.length = 0;
      for (const mat of ownedMaterials) {
        if (mat && typeof mat.dispose === 'function') mat.dispose();
      }
      ownedMaterials.length = 0;
      activeBuffers.length = 0;
      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: meshed.bounds,
    stats: meshed.stats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}
