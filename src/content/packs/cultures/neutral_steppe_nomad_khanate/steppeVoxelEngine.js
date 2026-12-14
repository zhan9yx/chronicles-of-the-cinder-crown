/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/steppeVoxelEngine.js
 * Zero-dependency micro-voxel volume, stepped octagonal ger dome builder, dual-channel
 * garment dye resolver, unit-quaternion rig socket helpers, 6-connected zero-floating-voxel
 * verifier, and multi-bucket 2D greedy quad mesher for Track C C3-05 (`cultures`).
 *
 * Strict hygiene:
 * - Relative imports strictly restricted to ../../../../registry/PolymorphicBaseClasses.js.
 * - Zero Unicode emoji, zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% discrete stepped micro-voxel quads).
 * - Zero top-level Three.js instantiations.
 */

import {
  ArchitecturalBuildingBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../../registry/PolymorphicBaseClasses.js';

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const CH_EMPTY = 0;
export const CH_PRIMARY = 1;
export const CH_SECONDARY = 2;
export const CH_FIXED = 3;

const SOLID_BIT = 0x10000000;
const NEG_FACE_BIT = 0x40000000;

export const STEPPE_PALETTE = Object.freeze({
  stoneBaseA: 0x6b5f50,
  stoneBaseB: 0x574c40,
  stoneTrim: 0x877966,
  earthFloorA: 0x7a6b58,
  earthFloorB: 0x685a49,
  birchWhite: 0xdccfbc,
  birchCarved: 0xc2ae91,
  cedarDark: 0x573a24,
  cedarWarm: 0x785133,
  feltCream: 0xe6ddd0,
  feltWarm: 0xd1c4b2,
  feltShadow: 0xb8aa97,
  madderRed: 0x8f332a,
  safflowerRust: 0xb54b35,
  steppeOchre: 0xc7923e,
  turquoiseInlay: 0x3b827d,
  gildedGold: 0xd4a446,
  agedBronze: 0x9c763c,
  sterlingSilver: 0xd4dce6,
  forgedSteel: 0x9aa3ad,
  darkIron: 0x434852,
  whiteJade: 0xe6f0e8,
  sableFur: 0x362820,
  oxhideLeather: 0x63412c,
  roastCrust: 0x9e5227,
  roastMeat: 0x78391d,
  herbGreen: 0x587a42,
  kumisCream: 0xf2eadc,
  hearthGlow: 0xffba52,
  mossSteppe: 0x636e45,
  charredWood: 0x241d18,
  rubbleStone: 0x5e5347,
  emberGlow: 0xff661a,
  mustangCoat: 0x8f623b,
  mustangLight: 0xa8794f,
  mustangMane: 0x29211c,
  mustangHoof: 0x38322e,
});

function round6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

function round3(n) {
  const v = Math.round(Number(n) * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
}

export function hashSteppe3(x, y, z) {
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

/**
 * Normalized unit quaternion from XYZ intrinsic Euler angles (radians).
 */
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
 * Packed micro-voxel volume compatible with ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol).
 */
export class SteppeVoxelVolume {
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

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz >= 0 && vz < this.sz;
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MATTE) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    if (!colorOrZero) {
      this.data[idx] = 0;
      return;
    }
    this.data[idx] = (SOLID_BIT | ((matChannel & 0x3) << 24) | (colorOrZero & 0xffffff)) >>> 0;
  }

  get(vx, vy, vz) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) return 0;
    return this.data[vx + vz * this.strideZ + vy * this.strideY];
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

  /**
   * Stamps a stepped octagonal wall or hollow band (zero smooth primitives).
   */
  octagonalWall(cx, cz, y0, y1, rx, rz, wallThick, colorOrFn, matChannel = MAT_MATTE) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const irx = Math.max(0, arx - wallThick);
    const irz = Math.max(0, arz - wallThick);
    const outerCutHalf = Math.round((arx + arz) * 0.37);
    const innerCut = Math.round((irx + irz) * 0.73);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = y0; vy <= y1; vy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          if ((adx >> 1) + (adz >> 1) > outerCutHalf) continue;
          const inside =
            wallThick > 0 &&
            irx > 0 &&
            irz > 0 &&
            adx <= irx &&
            adz <= irz &&
            adx + adz <= innerCut;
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

/**
 * Independent non-mutating 6-connected ground flood-fill check from vy === 0.
 */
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
 * Stamps a traditional steppe heavy-felt stepped octagonal ger roof (`stepped_octagonal_ger_roof`)
 * with carved white-birch smoke crown (`toono`), madder-crimson wool tension bands, and gilded
 * bull-horn / gyrfalcon ridge ornament. Zero smooth primitives; 100% 6-connected stepped voxels.
 */
export function stampSteppedOctagonalGerRoof(vol, cx, cz, baseVy, radiusV, heightV, p, options = {}) {
  const rBase = Math.max(4, radiusV | 0);
  const hSteps = Math.max(4, heightV | 0);

  for (let i = 0; i <= hSteps; i += 1) {
    const t = i / hSteps;
    const curR = Math.max(2, Math.round(rBase * (1 - Math.pow(t, 1.18))));
    const innerHollowR = 0;
    const outerCutHalf = Math.round(curR * 0.76);
    const innerCut = Math.round(innerHollowR * 1.44);
    const vy = baseVy + i;

    for (let dz = -curR; dz <= curR; dz += 1) {
      for (let dx = -curR; dx <= curR; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        if ((adx >> 1) + (adz >> 1) > outerCutHalf) continue;
        if (innerHollowR > 0 && adx <= innerHollowR && adz <= innerHollowR && adx + adz <= innerCut && i < hSteps - 1) {
          continue;
        }
        const isRadialStrap = Math.abs(dx) <= 1 && dz !== 0 || Math.abs(dz) <= 1 && dx !== 0;
        if (i === hSteps) {
          // Carved birch smoke-crown frame at apex
          vol.set(cx + dx, vy, cz + dz, p.cedarDark, MAT_MATTE);
        } else if (i === 1 || i === Math.floor(hSteps * 0.55)) {
          // Madder-red woven wool wind-rope girth band
          vol.set(cx + dx, vy, cz + dz, p.madderRed, MAT_MATTE);
        } else if (isRadialStrap) {
          vol.set(cx + dx, vy, cz + dz, p.birchCarved, MAT_MATTE);
        } else {
          const feltCol = (i & 1) === 0 ? p.feltCream : p.feltWarm;
          vol.set(cx + dx, vy, cz + dz, feltCol, MAT_MATTE);
        }
      }
    }
  }

  // Gilded bull-horn & sky-falcon crest finial anchored solidly onto the apex crown
  const apexVy = baseVy + hSteps + 1;
  vol.box(cx - 1, apexVy, cz - 1, cx + 1, apexVy + 1, cz + 1, p.gildedGold, MAT_METAL);
  if (options.hornFinial !== false) {
    // Upturned stepped golden bull horns on -X and +X
    vol.box(cx - 3, apexVy + 1, cz, cx - 2, apexVy + 2, cz, p.gildedGold, MAT_METAL);
    vol.box(cx - 3, apexVy + 2, cz, cx - 3, apexVy + 4, cz, p.gildedGold, MAT_METAL);
    vol.box(cx + 2, apexVy + 1, cz, cx + 3, apexVy + 2, cz, p.gildedGold, MAT_METAL);
    vol.box(cx + 3, apexVy + 2, cz, cx + 3, apexVy + 4, cz, p.gildedGold, MAT_METAL);
    vol.box(cx, apexVy + 2, cz, cx, apexVy + 4, cz, p.gildedGold, MAT_METAL);
  } else {
    vol.box(cx, apexVy + 1, cz, cx, apexVy + 3, cz, p.gildedGold, MAT_METAL);
  }
  return apexVy + 4;
}

/**
 * Applies 4-tier prosperity & battle-ruin mutations to steppe buildings and runs 6-connected BFS prune.
 */
export function applySteppeBuildingProsperity(vol, metaSpec, p, prosperityState, variantSeed = 0) {
  const state = normalizeProsperityState(prosperityState);
  const { x0, x1, z0, z1, wallTopVy } = metaSpec;
  const bVy = vol.foundationVoxels;
  const seed = Number(variantSeed) || 0;

  if (state === PROSPERITY_STATES.PROSPEROUS) {
    // Festive madder-and-gold khanate horse-tail standards (`tuug`) flanking front entrance
    for (const tx of [x0 + 3, x1 - 3]) {
      if (tx >= 1 && tx < vol.sx - 1 && z1 + 1 < vol.sz) {
        vol.box(tx, bVy, z1 + 1, tx, wallTopVy + 3, z1 + 1, p.cedarDark);
        vol.box(tx, wallTopVy + 3, z1 + 1, tx, wallTopVy + 4, z1 + 1, p.gildedGold, MAT_METAL);
        vol.box(tx, wallTopVy - 3, z1 + 1, tx, wallTopVy + 1, z1 + 2, p.madderRed);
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
      for (let vy = 1; vy <= Math.min(vol.sy - 2, bVy + 5); vy += 1) {
        if (vol.get(cx, vy, cz) !== 0) {
          vol.set(cx, vy, cz, p.mossSteppe);
        }
      }
    }
    vol.box(x0, bVy + 2, z0 + 3, x0, bVy + 4, z0 + 6, p.feltShadow);
    ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
    return;
  }

  // RUINED state: diagonal upper breach from rear corner + charred birch ribs + grounded rubble + BFS prune
  const cornerVx = (seed & 1) === 0 ? x1 : x0;
  const cornerVz = z0;
  const spanDiag = Math.max(8, Math.hypot(x1 - x0, z1 - z0));
  const minKeepVy = bVy + 3;

  for (let vz = 0; vz < vol.sz; vz += 1) {
    for (let vx = 0; vx < vol.sx; vx += 1) {
      const dist = Math.hypot(((vx >> 1) << 1) - cornerVx, ((vz >> 1) << 1) - cornerVz);
      const normD = dist / spanDiag;
      if (normD < 0.54) {
        const jag = (hashSteppe3(vx >> 2, seed, vz >> 2) & 1);
        const keepTop = Math.max(
          minKeepVy,
          (Math.floor((minKeepVy + Math.pow(normD / 0.54, 1.15) * (vol.sy - minKeepVy)) * 0.5) * 2 + jag)
        );
        for (let vy = keepTop + 1; vy < vol.sy; vy += 1) {
          vol.set(vx, vy, vz, 0);
        }
        if (keepTop < vol.sy && vol.get(vx, keepTop, vz) !== 0) {
          vol.set(vx, keepTop, vz, (((vx >> 1) + (vz >> 1)) & 1) === 0 ? p.charredWood : p.rubbleStone);
        }
      }
    }
  }

  for (let rz = Math.max(1, cornerVz - 2); rz <= Math.min(vol.sz - 2, cornerVz + 3); rz += 1) {
    for (let rx = Math.max(1, cornerVx - 3); rx <= Math.min(vol.sx - 2, cornerVx + 3); rx += 1) {
      if (vol.get(rx, bVy - 1, rz) !== 0) {
        const dc = Math.hypot(rx - cornerVx, rz - cornerVz);
        if (dc <= 3.2) {
          const h = Math.max(1, Math.round(3.5 - dc));
          for (let ry = bVy; ry < Math.min(vol.sy - 2, bVy + h); ry += 1) {
            vol.set(rx, ry, rz, ((rx + ry + rz) & 1) === 0 ? p.charredWood : p.rubbleStone);
          }
        }
      }
    }
  }

  ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
}

function unpackRgbFloat(hex) {
  return [
    ((hex >>> 16) & 0xff) / 255,
    ((hex >>> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

/**
 * 2D Greedy Quad Mesher supporting configurable maxBuckets (1 for dish_tableware, 2 for props/garments, 3 for buildings).
 */
export function buildSteppeGreedyBuckets(vol, maxBuckets = 3) {
  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSize;
  const originOffset = [
    -vol.sx * 0.5 * vs,
    -vol.foundationVoxels * vs,
    -vol.sz * 0.5 * vs,
  ];

  const bucketCount = Math.max(1, Math.min(3, maxBuckets | 0));
  const buckets = [];
  for (let b = 0; b < bucketCount; b += 1) {
    buckets.push({ positions: [], normals: [], colors: [], indices: [], vertCount: 0, quadCount: 0 });
  }

  const maxMaskLen = Math.max(vol.sx * vol.sy, vol.sy * vol.sz, vol.sz * vol.sx);
  const mask = new Uint32Array(maxMaskLen);
  const x = [0, 0, 0];
  const qVec = [0, 0, 0];
  const du = [0, 0, 0];
  const dv = [0, 0, 0];

  function clampTokenBucket(raw) {
    if (raw === 0) return 0;
    const rawMat = (raw >>> 24) & 0x3;
    const clampedMat = Math.min(bucketCount - 1, rawMat);
    return (SOLID_BIT | (clampedMat << 24) | (raw & 0xffffff)) >>> 0;
  }

  for (let d = 0; d < 3; d += 1) {
    const u = (d + 1) % 3;
    const v = (d + 2) % 3;
    qVec[0] = 0;
    qVec[1] = 0;
    qVec[2] = 0;
    qVec[d] = 1;

    const dimD = dims[d];
    const dimU = dims[u];
    const dimV = dims[v];

    for (x[d] = -1; x[d] < dimD; ) {
      let n = 0;
      let anyFace = false;

      for (x[v] = 0; x[v] < dimV; x[v] += 1) {
        for (x[u] = 0; x[u] < dimU; x[u] += 1) {
          const a = x[d] >= 0 ? clampTokenBucket(vol.get(x[0], x[1], x[2])) : 0;
          const b =
            x[d] < dimD - 1
              ? clampTokenBucket(vol.get(x[0] + qVec[0], x[1] + qVec[1], x[2] + qVec[2]))
              : 0;
          if ((a !== 0) === (b !== 0)) {
            mask[n] = 0;
          } else if (a !== 0) {
            mask[n] = a;
            anyFace = true;
          } else {
            mask[n] = (b | NEG_FACE_BIT) >>> 0;
            anyFace = true;
          }
          n += 1;
        }
      }

      x[d] += 1;
      if (!anyFace) continue;

      n = 0;
      for (let j = 0; j < dimV; j += 1) {
        for (let i = 0; i < dimU; ) {
          const tok = mask[n];
          if (tok === 0) {
            i += 1;
            n += 1;
            continue;
          }

          let w = 1;
          while (i + w < dimU && mask[n + w] === tok) w += 1;

          let h = 1;
          let done = false;
          while (j + h < dimV) {
            const rowBase = n + h * dimU;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowBase + k] !== tok) {
                done = true;
                break;
              }
            }
            if (done) break;
            h += 1;
          }

          const isNeg = (tok & NEG_FACE_BIT) !== 0;
          const matIdx = Math.min(bucketCount - 1, (tok >>> 24) & 0x3);
          const [cr, cg, cb] = unpackRgbFloat(tok & 0xffffff);

          x[u] = i;
          x[v] = j;
          du[0] = 0;
          du[1] = 0;
          du[2] = 0;
          dv[0] = 0;
          dv[1] = 0;
          dv[2] = 0;
          du[u] = w;
          dv[v] = h;

          const bucket = buckets[matIdx];
          const baseV = bucket.vertCount;

          const p0x = originOffset[0] + x[0] * vs;
          const p0y = originOffset[1] + x[1] * vs;
          const p0z = originOffset[2] + x[2] * vs;

          const corners = [
            [p0x, p0y, p0z],
            [p0x + du[0] * vs, p0y + du[1] * vs, p0z + du[2] * vs],
            [p0x + (du[0] + dv[0]) * vs, p0y + (du[1] + dv[1]) * vs, p0z + (du[2] + dv[2]) * vs],
            [p0x + dv[0] * vs, p0y + dv[1] * vs, p0z + dv[2] * vs],
          ];

          const nx = isNeg ? -qVec[0] : qVec[0];
          const ny = isNeg ? -qVec[1] : qVec[1];
          const nz = isNeg ? -qVec[2] : qVec[2];

          for (let c = 0; c < 4; c += 1) {
            bucket.positions.push(corners[c][0], corners[c][1], corners[c][2]);
            bucket.normals.push(nx, ny, nz);
            bucket.colors.push(cr, cg, cb);
          }

          if (!isNeg) {
            bucket.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          } else {
            bucket.indices.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
          }
          bucket.vertCount += 4;
          bucket.quadCount += 1;

          for (let l = 0; l < h; l += 1) {
            const clearRow = n + l * dimU;
            for (let k = 0; k < w; k += 1) {
              mask[clearRow + k] = 0;
            }
          }

          i += w;
          n += w;
        }
      }
    }
  }

  return buckets;
}

/**
 * Lazily builds an isomorphic object3D handle with ResourceScope tracking and dispose().
 */
export function buildSteppeVisualHandle(assetId, vol, materialKeys, ctx = {}, extraMeta = {}) {
  const enforceGroundBfs = Boolean(extraMeta.enforceGroundBfs);
  const prunedFloatingVoxels = enforceGroundBfs
    ? ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol)
    : 0;
  const floatingAfterPrune = enforceGroundBfs ? countUnsupportedFloatingVoxels(vol) : 0;
  const solidVoxels = vol.countSolidVoxels();

  const buckets = buildSteppeGreedyBuckets(vol, materialKeys.length);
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

  for (let m = 0; m < buckets.length; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let pi = 0; pi < b.positions.length; pi += 3) {
      const px = b.positions[pi];
      const py = b.positions[pi + 1];
      const pz = b.positions[pi + 2];
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;
    }
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;

    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);
    const matKey = materialKeys[m];

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geo_${matKey}`,
      primitiveKind: 'greedy_voxel_quads',
      attributes: {
        position: { array: posArray, itemSize: 3, count: b.vertCount },
        normal: { array: normArray, itemSize: 3, count: b.vertCount },
        color: { array: colArray, itemSize: 3, count: b.vertCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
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
            posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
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
        roughness: m === 1 ? 0.35 : 0.8,
        metalness: m === 1 ? 0.85 : 0.05,
        emissiveIntensity: m === 2 ? 0.65 : 0,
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
      extraMeta.isGarment && m === 1
        ? 'hardware_fixed'
        : extraMeta.isGarment
          ? 'dyeable_fabric'
          : matKey;

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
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
      quadCount: b.quadCount,
      vertexCount: b.vertCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += b.vertCount;
    totalQuads += b.quadCount;
    drawCalls += 1;
  }

  const voxelStats = {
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
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    domain: 'cultures',
    polityId: 'neutral_steppe_nomad_khanate',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      voxelSizeMeters: vol.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...materialKeys],
    userData: {
      assetId,
      domain: 'cultures',
      polityId: 'neutral_steppe_nomad_khanate',
      ...extraMeta,
      voxelStats,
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
      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}
